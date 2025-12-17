# Dokumentasi Backend Laravel - Konfirmasi Pembayaran Al Amin Got Talent

## 📋 Daftar Isi
1. [Database Migration](#1-database-migration)
2. [Model](#2-model)
3. [Request Validation](#3-request-validation)
4. [Controller](#4-controller)
5. [Routes](#5-routes)
6. [Response Format](#6-response-format)
7. [File Storage](#7-file-storage)

---

## 1. Database Migration

### Migration: `create_konfirmasi_pembayaran_got_talent_table.php`

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('konfirmasi_pembayaran_got_talent', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('pendaftaran_got_talent_id'); // Foreign key ke tabel pendaftaran
            $table->date('tanggal_pembayaran');
            $table->decimal('jumlah_pembayaran', 15, 2);
            $table->enum('metode_pembayaran', ['transfer', 'tunai']);
            $table->string('bukti_pembayaran')->nullable(); // Path/URL file bukti
            $table->text('keterangan')->nullable();
            $table->enum('status', ['pending', 'diverifikasi', 'ditolak'])->default('pending');
            $table->text('catatan_admin')->nullable(); // Catatan dari admin saat verifikasi
            $table->unsignedBigInteger('diverifikasi_oleh')->nullable(); // ID admin yang verifikasi
            $table->timestamp('diverifikasi_pada')->nullable();
            $table->timestamps();
            
            // Foreign keys
            $table->foreign('pendaftaran_got_talent_id')
                  ->references('id')
                  ->on('pendaftaran_got_talent')
                  ->onDelete('cascade');
                  
            $table->foreign('diverifikasi_oleh')
                  ->references('id')
                  ->on('users')
                  ->onDelete('set null');
                  
            // Index untuk performa
            $table->index('pendaftaran_got_talent_id');
            $table->index('status');
        });
    }

    public function down()
    {
        Schema::dropIfExists('konfirmasi_pembayaran_got_talent');
    }
};
```

**Jalankan migration:**
```bash
php artisan migrate
```

---

## 2. Model

### Model: `KonfirmasiPembayaranGotTalent.php`

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KonfirmasiPembayaranGotTalent extends Model
{
    use HasFactory;

    protected $table = 'konfirmasi_pembayaran_got_talent';

    protected $fillable = [
        'pendaftaran_got_talent_id',
        'tanggal_pembayaran',
        'jumlah_pembayaran',
        'metode_pembayaran',
        'bukti_pembayaran',
        'keterangan',
        'status',
        'catatan_admin',
        'diverifikasi_oleh',
        'diverifikasi_pada',
    ];

    protected $casts = [
        'tanggal_pembayaran' => 'date',
        'jumlah_pembayaran' => 'decimal:2',
        'diverifikasi_pada' => 'datetime',
    ];

    // Relationship dengan PendaftaranGotTalent
    public function pendaftaran(): BelongsTo
    {
        return $this->belongsTo(PendaftaranGotTalent::class, 'pendaftaran_got_talent_id');
    }

    // Relationship dengan User (admin yang verifikasi)
    public function verifikator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'diverifikasi_oleh');
    }

    // Accessor untuk URL bukti pembayaran
    public function getBuktiPembayaranUrlAttribute()
    {
        if ($this->bukti_pembayaran) {
            return asset('storage/' . $this->bukti_pembayaran);
        }
        return null;
    }

    // Scope untuk filter status
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeDiverifikasi($query)
    {
        return $query->where('status', 'diverifikasi');
    }

    public function scopeDitolak($query)
    {
        return $query->where('status', 'ditolak');
    }
}
```

---

## 3. Request Validation

### Form Request: `KonfirmasiPembayaranRequest.php`

```php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KonfirmasiPembayaranRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Atau tambahkan logic authorization jika diperlukan
    }

    public function rules()
    {
        return [
            'tanggal_pembayaran' => [
                'required',
                'date',
                'before_or_equal:today', // Tidak boleh lebih dari hari ini
            ],
            'jumlah_pembayaran' => [
                'required',
                'numeric',
                'min:1',
            ],
            'metode_pembayaran' => [
                'required',
                'string',
                Rule::in(['transfer', 'tunai']),
            ],
            'bukti_pembayaran' => [
                'required',
                'file',
                'mimes:jpeg,jpg,png,pdf',
                'max:5120', // Max 5MB
            ],
            'keterangan' => [
                'nullable',
                'string',
                'max:500',
            ],
        ];
    }

    public function messages()
    {
        return [
            'tanggal_pembayaran.required' => 'Tanggal pembayaran wajib diisi',
            'tanggal_pembayaran.date' => 'Format tanggal pembayaran tidak valid',
            'tanggal_pembayaran.before_or_equal' => 'Tanggal pembayaran tidak boleh lebih dari hari ini',
            'jumlah_pembayaran.required' => 'Jumlah pembayaran wajib diisi',
            'jumlah_pembayaran.numeric' => 'Jumlah pembayaran harus berupa angka',
            'jumlah_pembayaran.min' => 'Jumlah pembayaran minimal 1',
            'metode_pembayaran.required' => 'Metode pembayaran wajib dipilih',
            'metode_pembayaran.in' => 'Metode pembayaran tidak valid',
            'bukti_pembayaran.required' => 'Bukti pembayaran wajib diupload',
            'bukti_pembayaran.file' => 'Bukti pembayaran harus berupa file',
            'bukti_pembayaran.mimes' => 'Format file tidak didukung. Gunakan JPG, PNG, atau PDF',
            'bukti_pembayaran.max' => 'Ukuran file maksimal 5MB',
            'keterangan.max' => 'Keterangan maksimal 500 karakter',
        ];
    }
}
```

---

## 4. Controller

### Controller: `KonfirmasiPembayaranGotTalentController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\KonfirmasiPembayaranRequest;
use App\Models\KonfirmasiPembayaranGotTalent;
use App\Models\PendaftaranGotTalent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class KonfirmasiPembayaranGotTalentController extends Controller
{
    /**
     * Simpan konfirmasi pembayaran
     */
    public function store(KonfirmasiPembayaranRequest $request)
    {
        try {
            // Get user yang sedang login (dari token)
            $user = Auth::user();
            
            // Cari pendaftaran berdasarkan user_id
            $pendaftaran = PendaftaranGotTalent::where('user_id', $user->id)
                ->orWhere('email', $user->email)
                ->first();

            if (!$pendaftaran) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data pendaftaran tidak ditemukan',
                ], 404);
            }

            // Cek apakah sudah ada konfirmasi pembayaran yang pending atau diverifikasi
            $existingKonfirmasi = KonfirmasiPembayaranGotTalent::where('pendaftaran_got_talent_id', $pendaftaran->id)
                ->whereIn('status', ['pending', 'diverifikasi'])
                ->first();

            if ($existingKonfirmasi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anda sudah memiliki konfirmasi pembayaran yang sedang diproses',
                    'data' => $existingKonfirmasi,
                ], 422);
            }

            // Upload file bukti pembayaran
            $buktiPembayaran = null;
            if ($request->hasFile('bukti_pembayaran')) {
                $file = $request->file('bukti_pembayaran');
                $fileName = 'bukti_pembayaran_' . $pendaftaran->id . '_' . time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('bukti_pembayaran_got_talent', $fileName, 'public');
                $buktiPembayaran = $path;
            }

            // Simpan konfirmasi pembayaran
            $konfirmasi = KonfirmasiPembayaranGotTalent::create([
                'pendaftaran_got_talent_id' => $pendaftaran->id,
                'tanggal_pembayaran' => $request->tanggal_pembayaran,
                'jumlah_pembayaran' => $request->jumlah_pembayaran,
                'metode_pembayaran' => $request->metode_pembayaran,
                'bukti_pembayaran' => $buktiPembayaran,
                'keterangan' => $request->keterangan,
                'status' => 'pending',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Konfirmasi pembayaran berhasil dikirim',
                'data' => [
                    'id' => $konfirmasi->id,
                    'tanggal_pembayaran' => $konfirmasi->tanggal_pembayaran->format('Y-m-d'),
                    'jumlah_pembayaran' => (float) $konfirmasi->jumlah_pembayaran,
                    'metode_pembayaran' => $konfirmasi->metode_pembayaran,
                    'bukti_pembayaran' => $konfirmasi->bukti_pembayaran_url,
                    'keterangan' => $konfirmasi->keterangan,
                    'status' => $konfirmasi->status,
                    'created_at' => $konfirmasi->created_at->format('Y-m-d H:i:s'),
                ],
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat menyimpan konfirmasi pembayaran',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Get konfirmasi pembayaran user yang sedang login
     */
    public function show()
    {
        try {
            $user = Auth::user();
            
            // Cari pendaftaran berdasarkan user_id
            $pendaftaran = PendaftaranGotTalent::where('user_id', $user->id)
                ->orWhere('email', $user->email)
                ->first();

            if (!$pendaftaran) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data pendaftaran tidak ditemukan',
                ], 404);
            }

            // Cari konfirmasi pembayaran
            $konfirmasi = KonfirmasiPembayaranGotTalent::where('pendaftaran_got_talent_id', $pendaftaran->id)
                ->latest()
                ->first();

            if (!$konfirmasi) {
                return response()->json([
                    'success' => false,
                    'message' => 'Konfirmasi pembayaran tidak ditemukan',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $konfirmasi->id,
                    'tanggal_pembayaran' => $konfirmasi->tanggal_pembayaran->format('Y-m-d'),
                    'jumlah_pembayaran' => (float) $konfirmasi->jumlah_pembayaran,
                    'metode_pembayaran' => $konfirmasi->metode_pembayaran,
                    'bukti_pembayaran' => $konfirmasi->bukti_pembayaran_url,
                    'keterangan' => $konfirmasi->keterangan,
                    'status' => $konfirmasi->status,
                    'catatan_admin' => $konfirmasi->catatan_admin,
                    'diverifikasi_pada' => $konfirmasi->diverifikasi_pada ? $konfirmasi->diverifikasi_pada->format('Y-m-d H:i:s') : null,
                    'created_at' => $konfirmasi->created_at->format('Y-m-d H:i:s'),
                    'updated_at' => $konfirmasi->updated_at->format('Y-m-d H:i:s'),
                ],
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengambil data konfirmasi pembayaran',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Update status konfirmasi pembayaran (untuk admin)
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:diverifikasi,ditolak',
            'catatan_admin' => 'nullable|string|max:500',
        ]);

        try {
            $konfirmasi = KonfirmasiPembayaranGotTalent::findOrFail($id);
            
            $konfirmasi->update([
                'status' => $request->status,
                'catatan_admin' => $request->catatan_admin,
                'diverifikasi_oleh' => Auth::id(),
                'diverifikasi_pada' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Status konfirmasi pembayaran berhasil diupdate',
                'data' => $konfirmasi,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengupdate status',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * List semua konfirmasi pembayaran (untuk admin)
     */
    public function index(Request $request)
    {
        try {
            $query = KonfirmasiPembayaranGotTalent::with(['pendaftaran', 'verifikator']);

            // Filter by status
            if ($request->has('status')) {
                $query->where('status', $request->status);
            }

            // Search
            if ($request->has('search')) {
                $search = $request->search;
                $query->whereHas('pendaftaran', function($q) use ($search) {
                    $q->where('nama_lengkap', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            }

            $konfirmasi = $query->latest()->paginate(15);

            return response()->json([
                'success' => true,
                'data' => $konfirmasi,
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengambil data',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
```

---

## 5. Routes

### Tambahkan di `routes/api.php`

```php
<?php

use App\Http\Controllers\Api\KonfirmasiPembayaranGotTalentController;
use Illuminate\Support\Facades\Route;

// Routes untuk user (peserta)
Route::middleware('auth:sanctum')->group(function () {
    // Konfirmasi pembayaran
    Route::post('/pendaftaran-got-talent/konfirmasi-pembayaran', [KonfirmasiPembayaranGotTalentController::class, 'store']);
    Route::get('/pendaftaran-got-talent/get-konfirmasi-pembayaran', [KonfirmasiPembayaranGotTalentController::class, 'show']);
});

// Routes untuk admin (opsional, jika diperlukan)
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::get('/konfirmasi-pembayaran-got-talent', [KonfirmasiPembayaranGotTalentController::class, 'index']);
    Route::put('/konfirmasi-pembayaran-got-talent/{id}/status', [KonfirmasiPembayaranGotTalentController::class, 'updateStatus']);
});
```

---

## 6. Response Format

### Success Response (Store)
```json
{
    "success": true,
    "message": "Konfirmasi pembayaran berhasil dikirim",
    "data": {
        "id": 1,
        "tanggal_pembayaran": "2026-01-15",
        "jumlah_pembayaran": 50000,
        "metode_pembayaran": "transfer",
        "bukti_pembayaran": "http://domain.com/storage/bukti_pembayaran_got_talent/bukti_pembayaran_1_1234567890_abc123.jpg",
        "keterangan": "Transfer dari BCA",
        "status": "pending",
        "created_at": "2026-01-15 10:30:00"
    }
}
```

### Success Response (Show)
```json
{
    "success": true,
    "data": {
        "id": 1,
        "tanggal_pembayaran": "2026-01-15",
        "jumlah_pembayaran": 50000,
        "metode_pembayaran": "transfer",
        "bukti_pembayaran": "http://domain.com/storage/bukti_pembayaran_got_talent/bukti_pembayaran_1_1234567890_abc123.jpg",
        "keterangan": "Transfer dari BCA",
        "status": "diverifikasi",
        "catatan_admin": "Pembayaran sudah diterima",
        "diverifikasi_pada": "2026-01-16 14:20:00",
        "created_at": "2026-01-15 10:30:00",
        "updated_at": "2026-01-16 14:20:00"
    }
}
```

### Error Response (404 - Not Found)
```json
{
    "success": false,
    "message": "Konfirmasi pembayaran tidak ditemukan"
}
```

### Error Response (422 - Validation Error)
```json
{
    "success": false,
    "message": "Validasi gagal",
    "errors": {
        "tanggal_pembayaran": ["Tanggal pembayaran wajib diisi"],
        "jumlah_pembayaran": ["Jumlah pembayaran harus berupa angka"],
        "bukti_pembayaran": ["Bukti pembayaran wajib diupload"]
    }
}
```

---

## 7. File Storage

### Setup Storage Link

Pastikan storage link sudah dibuat:

```bash
php artisan storage:link
```

### Konfigurasi Storage

Pastikan di `config/filesystems.php` sudah ada:

```php
'disks' => [
    'public' => [
        'driver' => 'local',
        'root' => storage_path('app/public'),
        'url' => env('APP_URL').'/storage',
        'visibility' => 'public',
    ],
],
```

### Folder Structure
```
storage/
  app/
    public/
      bukti_pembayaran_got_talent/
        bukti_pembayaran_1_1234567890_abc123.jpg
        bukti_pembayaran_2_1234567891_def456.png
        ...
```

---

## 8. Checklist Implementasi

- [ ] Buat migration `create_konfirmasi_pembayaran_got_talent_table`
- [ ] Jalankan migration
- [ ] Buat model `KonfirmasiPembayaranGotTalent`
- [ ] Buat form request `KonfirmasiPembayaranRequest`
- [ ] Buat controller `KonfirmasiPembayaranGotTalentController`
- [ ] Tambahkan routes di `routes/api.php`
- [ ] Setup storage link (`php artisan storage:link`)
- [ ] Test endpoint dengan Postman/Thunder Client
- [ ] Pastikan authentication middleware bekerja
- [ ] Test upload file (image & PDF)
- [ ] Test validasi form
- [ ] Test response format

---

## 9. Catatan Penting

1. **Authentication**: Pastikan menggunakan middleware `auth:sanctum` atau sesuai dengan sistem auth yang digunakan
2. **File Upload**: Maksimal ukuran file 5MB, format yang diterima: JPG, PNG, PDF
3. **Status**: 
   - `pending`: Menunggu verifikasi admin
   - `diverifikasi`: Sudah diverifikasi dan diterima
   - `ditolak`: Ditolak oleh admin
4. **Relasi**: Pastikan tabel `pendaftaran_got_talent` sudah ada dan memiliki kolom `user_id` atau `email`
5. **Security**: Pastikan file yang diupload divalidasi dengan benar untuk mencegah upload file berbahaya

---

## 10. Testing dengan Postman

### Request: POST `/api/pendaftaran-got-talent/konfirmasi-pembayaran`

**Headers:**
```
Authorization: Bearer {token}
Accept: application/json
```

**Body (form-data):**
- `tanggal_pembayaran`: 2026-01-15
- `jumlah_pembayaran`: 50000
- `metode_pembayaran`: transfer
- `bukti_pembayaran`: [file]
- `keterangan`: Transfer dari BCA (optional)

### Request: GET `/api/pendaftaran-got-talent/get-konfirmasi-pembayaran`

**Headers:**
```
Authorization: Bearer {token}
Accept: application/json
```

---

**Selamat mengimplementasikan! 🚀**


