
$(document).ready(function () {
  let semuaRuangan = [];
  let lantaiAktif = 1;
  let kelompokAktif = "C";
  let ruanganDipilih = null;

  
const gambarDenah = {
  1: "Lantai-1.png",
  2: "Lantai-2.png",
  3: "Lantai-3.png",
  4: "Lantai-4.png",
  5: "Lantai-5.png",
  6: "Lantai-6.png"
};


  let riwayat = JSON.parse(
    localStorage.getItem("pengajuanRuangKita") || "[]"
  );

  // MEMUAT DATA JSON DENGAN AJAX
  $.getJSON("ruangan.json")
    .done(function (data) {
      semuaRuangan = [];

      data.ruangan.forEach(function (item) {
        for (let nomor = item.awal; nomor <= item.akhir; nomor++) {
          semuaRuangan.push({
            lantai: Number(item.lantai),
            kelompok: item.kelompok,
            kode: item.kelompok + "." + nomor,
            jurusan: item.jurusan
          });
        }
      });

      tampilkanRuangan();
    })
    .fail(function () {
      $("#roomGrid").html(
        "<p class='empty-state'>Data gagal dimuat. Pastikan ruangan.json berada satu folder dengan index.html dan jalankan Live Server.</p>"
      );
    });

  // MENAMPILKAN NOMOR RUANGAN
  function tampilkanRuangan() {
    const hasil = semuaRuangan.filter(function (item) {
      return item.lantai === lantaiAktif &&
             item.kelompok === kelompokAktif;
    });

    $("#roomHeading").text(
      "Lantai " + lantaiAktif + " - Kelompok " + kelompokAktif
    );

    $("#roomTotal").text(hasil.length + " Ruangan");
    $("#roomGrid").empty();

    if (hasil.length === 0) {
      $("#roomGrid").html(
        "<p class='empty-state'>Belum ada data ruangan untuk kelompok ini.</p>"
      );
      return;
    }

    hasil.forEach(function (ruang) {
      const kartu = $("<button>", {
        type: "button",
        class: "room-card"
      });

      $("<strong>").text(ruang.kode).appendTo(kartu);
      $("<span>").text(ruang.jurusan).appendTo(kartu);
      $("<small>").text("Lantai " + ruang.lantai).appendTo(kartu);

      if (
        ruanganDipilih &&
        ruanganDipilih.kode === ruang.kode &&
        ruanganDipilih.lantai === ruang.lantai
      ) {
        kartu.addClass("selected");
      }

      kartu.on("click", function () {
        ruanganDipilih = ruang;

        $("#selectedName").text(ruang.kode);
        $("#selectedMajor").text(
          ruang.jurusan + " • Lantai " + ruang.lantai
        );

        $("#formRoom").text(
          ruang.kode + " - " + ruang.jurusan
        );

        $("#continueBooking").prop("disabled", false);

        tampilkanRuangan();
      });

      $("#roomGrid").append(kartu);
    });
  }

  // PILIH LANTAI
  $(".floor-btn").on("click", function () {
    lantaiAktif = Number($(this).data("floor"));

    $(".floor-btn").removeClass("active");
    $(this).addClass("active");

    $("#mapImage").attr("src", gambarDenah[lantaiAktif]);
    $("#mapImage").attr("alt", "Denah lantai " + lantaiAktif);
    $("#mapTitle").text("Denah Lantai " + lantaiAktif);

    ruanganDipilih = null;
    $("#selectedName").text("Belum ada ruangan dipilih");
    $("#selectedMajor").text("Silakan pilih kartu ruangan.");
    $("#formRoom").text("Belum memilih ruangan");
    $("#continueBooking").prop("disabled", true);

    tampilkanRuangan();
  });

  // PILIH KELOMPOK A, B, C
  $(".group-btn").on("click", function () {
    kelompokAktif = $(this).data("group");

    $(".group-btn").removeClass("active");
    $(this).addClass("active");

    ruanganDipilih = null;
    $("#selectedName").text("Belum ada ruangan dipilih");
    $("#selectedMajor").text("Silakan pilih kartu ruangan.");
    $("#formRoom").text("Belum memilih ruangan");
    $("#continueBooking").prop("disabled", true);

    tampilkanRuangan();
  });

  // PINDAH KE FORMULIR
  $("#continueBooking").on("click", function () {
    if (!ruanganDipilih) return;

    $("#peminjaman")[0].scrollIntoView({
      behavior: "smooth"
    });
  });

  // PERBESAR DENAH
  $("#mapImage").on("click", function () {
    $("#largeMap").attr("src", $(this).attr("src"));
    $("#mapModal").css("display", "flex").hide().fadeIn();
  });

  $("#closeModal").on("click", function () {
    $("#mapModal").fadeOut();
  });

  $("#mapModal").on("click", function (event) {
    if (event.target === this) {
      $(this).fadeOut();
    }
  });

  // FORM PEMINJAMAN
  $("#bookingForm").on("submit", function (event) {
    event.preventDefault();

    if (!ruanganDipilih) {
      pesan("Pilih nomor ruangan terlebih dahulu.", "error");
      return;
    }

    const nama = $("#nama").val().trim();
    const nim = $("#nim").val().trim();
    const email = $("#email").val().trim();
    const telepon = $("#telepon").val().trim();
    const tanggal = $("#tanggal").val();
    const mulai = $("#mulai").val();
    const selesai = $("#selesai").val();
    const keperluan = $("#keperluan").val().trim();

    if (
      !nama || !nim || !email || !telepon ||
      !tanggal || !mulai || !selesai || !keperluan
    ) {
      pesan("Semua kolom wajib diisi.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      pesan("Format email tidak valid.", "error");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(telepon)) {
      pesan("Nomor telepon harus 10 sampai 15 angka.", "error");
      return;
    }

    if (tanggal < tanggalHariIni()) {
      pesan("Tanggal peminjaman tidak boleh di masa lalu.", "error");
      return;
    }

    if (selesai <= mulai) {
      pesan("Jam selesai harus setelah jam mulai.", "error");
      return;
    }

    const dataBaru = {
      id: Date.now(),
      nama,
      nim,
      email,
      telepon,
      ruangan: ruanganDipilih.kode,
      jurusan: ruanganDipilih.jurusan,
      lantai: ruanganDipilih.lantai,
      tanggal,
      mulai,
      selesai,
      keperluan
    };

    riwayat.push(dataBaru);

    localStorage.setItem(
      "pengajuanRuangKita",
      JSON.stringify(riwayat)
    );

    tampilkanRiwayat();

    this.reset();
    ruanganDipilih = null;

    $("#selectedName").text("Belum ada ruangan dipilih");
    $("#selectedMajor").text("Silakan pilih kartu ruangan.");
    $("#formRoom").text("Belum memilih ruangan");
    $("#continueBooking").prop("disabled", true);

    tampilkanRuangan();
    pesan("Pengajuan berhasil disimpan!", "success");
  });

  function pesan(teks, jenis) {
    $("#formMessage")
      .removeClass("success error")
      .addClass(jenis)
      .text(teks)
      .hide()
      .fadeIn(200);
  }

  function tanggalHariIni() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  }

  $("#tanggal").attr("min", tanggalHariIni());

  // RIWAYAT PEMINJAMAN
  function tampilkanRiwayat() {
    $("#historyList").empty();
    $("#historyCount").text(riwayat.length + " Pengajuan");

    if (riwayat.length === 0) {
      $("#historyList").html(
        "<p class='empty-state'>Belum ada pengajuan peminjaman.</p>"
      );
      return;
    }

    riwayat.forEach(function (item) {
      const kartu = $("<div>", { class: "history-card" });
      const informasi = $("<div>");

      $("<strong>")
        .text(item.nama + " - " + item.ruangan)
        .appendTo(informasi);

      $("<p>")
        .text(item.jurusan + " • Lantai " + item.lantai)
        .appendTo(informasi);

      $("<p>")
        .text(item.tanggal + " | " + item.mulai + " - " + item.selesai)
        .appendTo(informasi);

      $("<p>")
        .text(item.keperluan)
        .appendTo(informasi);

      const tombolHapus = $("<button>", {
        type: "button",
        class: "delete-button",
        text: "Hapus"
      });

      tombolHapus.on("click", function () {
        if (confirm("Yakin ingin menghapus pengajuan ini?")) {
          riwayat = riwayat.filter(function (data) {
            return data.id !== item.id;
          });

          localStorage.setItem(
            "pengajuanRuangKita",
            JSON.stringify(riwayat)
          );

          tampilkanRiwayat();
        }
      });

      kartu.append(informasi, tombolHapus);
      $("#historyList").append(kartu);
    });
  }

  // TAMPILAN AWAL
  $(".floor-btn").removeClass("active");
  $('.floor-btn[data-floor="1"]').addClass("active");

  $(".group-btn").removeClass("active");
  $('.group-btn[data-group="C"]').addClass("active");

  $("#mapImage").attr("src", gambarDenah[1]);
  $("#mapTitle").text("Denah Lantai 1");

  tampilkanRiwayat();
});
