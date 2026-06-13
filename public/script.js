const form = document.getElementById("formTransaksi");
const filter = document.getElementById("filter");

const targetInput =
document.getElementById("targetInput");

const simpanTarget =
document.getElementById("simpanTarget");

filter.addEventListener(
    "change",
    loadData
);

simpanTarget.addEventListener(
    "click",
    () => {

        localStorage.setItem(
            "targetHarian",
            targetInput.value
        );

        loadData();

    }
);

targetInput.value =
localStorage.getItem(
    "targetHarian"
) || "";

form.addEventListener(
    "submit",
    async (e) => {

        e.preventDefault();

        const data = {

            tanggal:
            document.getElementById("tanggal").value,

            keterangan:
            document.getElementById("keterangan").value,

            jenis:
            document.getElementById("jenis").value,

            nominal:
            document.getElementById("nominal").value

        };

        const response =
        await fetch(
            "/api/transaksi",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                    "application/json"
                },

                body:
                JSON.stringify(data)
            }
        );

        const hasil =
        await response.json();

        alert(hasil.message);

        form.reset();

        loadData();

    }
);

async function loadData() {

    const response =
    await fetch("/api/transaksi");

    const data =
    await response.json();

    const pilihan =
    filter.value;

    let transaksi = data;

    // FILTER HARI
    if (pilihan === "hari") {

        const hariIni =
        new Date()
        .toISOString()
        .split("T")[0];

        transaksi =
        data.filter(
            item =>
            item.tanggal === hariIni
        );

    }

    // FILTER MINGGU
    if (pilihan === "minggu") {

        const sekarang =
        new Date();

        const tujuhHariLalu =
        new Date();

        tujuhHariLalu.setDate(
            sekarang.getDate() - 7
        );

        transaksi =
        data.filter(item => {

            const tanggal =
            new Date(item.tanggal);

            return (
                tanggal >=
                tujuhHariLalu
            );

        });

    }

    // FILTER BULAN
    if (pilihan === "bulan") {

        const sekarang =
        new Date();

        transaksi =
        data.filter(item => {

            const tanggal =
            new Date(item.tanggal);

            return (

                tanggal.getMonth()
                ===
                sekarang.getMonth()

                &&

                tanggal.getFullYear()
                ===
                sekarang.getFullYear()

            );

        });

    }

    const list =
    document.getElementById(
        "listTransaksi"
    );

    list.innerHTML = "";

    let totalMasuk = 0;
    let totalKeluar = 0;

    transaksi.forEach(item => {

        if (
            item.jenis ===
            "Masuk"
        ) {

            totalMasuk +=
            Number(item.nominal);

        } else {

            totalKeluar +=
            Number(item.nominal);

        }

        list.innerHTML += `

        <div class="transaksi">

            <div>

                <strong>
                ${item.keterangan}
                </strong>

                <br>

                ${item.tanggal}

            </div>

            <div>

                Rp ${Number(item.nominal)
                .toLocaleString()}

                <button
                class="hapus-btn"
                onclick="hapusData(${item.id})">

                <i class="fa-solid fa-trash"></i>

                </button>

            </div>

        </div>

        `;

    });

    const saldo =
    totalMasuk - totalKeluar;

    document.getElementById(
        "saldo"
    ).innerText =
    `Rp ${saldo.toLocaleString()}`;

    document.getElementById(
        "totalMasuk"
    ).innerText =
    `Rp ${totalMasuk.toLocaleString()}`;

    document.getElementById(
        "totalKeluar"
    ).innerText =
    `Rp ${totalKeluar.toLocaleString()}`;

    // ======================
    // TARGET HARIAN
    // ======================

    const hariIni =
    new Date()
    .toISOString()
    .split("T")[0];

    const pemasukanHariIni =
    data
    .filter(item =>

        item.jenis === "Masuk"

        &&

        item.tanggal === hariIni

    )
    .reduce(
        (total, item) =>

        total +
        Number(item.nominal),

        0
    );

    const target =
    Number(
        localStorage.getItem(
            "targetHarian"
        )
    );

    if (target > 0) {

        let progress =
        (pemasukanHariIni /
        target) * 100;

        if (
            progress > 100
        ) {
            progress = 100;
        }

        document.getElementById(
            "persenTarget"
        ).innerText =
        `${progress.toFixed(0)}%`;

        document.getElementById(
            "progressFill"
        ).style.width =
        `${progress}%`;

        document.getElementById(
            "targetNominal"
        ).innerText =
        `Rp ${target.toLocaleString()}`;

        document.getElementById(
            "tercapaiNominal"
        ).innerText =
        `Rp ${pemasukanHariIni.toLocaleString()}`;

        const sisa =
        Math.max(
            target -
            pemasukanHariIni,
            0
        );

        const sisaEl =
        document.getElementById(
            "sisaNominal"
        );

        if (sisaEl) {

            sisaEl.innerText =
            `Rp ${sisa.toLocaleString()}`;

        }

    }

}

async function hapusData(id) {

    const yakin =
    confirm(
        "Yakin ingin menghapus transaksi ini?"
    );

    if (!yakin) return;

    await fetch(
        `/api/transaksi/${id}`,
        {
            method:
            "DELETE"
        }
    );

    loadData();

}

loadData();