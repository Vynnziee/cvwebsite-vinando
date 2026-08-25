// ==========================================
// PRELOADER
// ==========================================
// Progress bar "palsu" yang merayap sampai ~90% sambil menunggu,
// lalu cepat menyelesaikan ke 100% begitu event window "load"
// benar-benar terpicu (semua gambar/font selesai dimuat). Ini
// memberi kesan loading yang jujur tanpa harus melacak setiap
// aset satu per satu.

const preloader = document.getElementById("preloader");
const preloaderFill = document.getElementById("preloaderFill");
const preloaderPercent = document.getElementById("preloaderPercent");

const prefersReducedMotionEarly =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if(preloader){

    document.body.classList.add("is-loading");

    if(prefersReducedMotionEarly){

        // Langsung selesai tanpa animasi progress kalau user
        // minta reduced motion

        window.addEventListener("load",() => {

            preloader.classList.add("loaded");
            document.body.classList.remove("is-loading");

            preloader.addEventListener(
                "transitionend",
                () => preloader.remove(),
                { once:true }
            );

        });

    }else{

        let progress = 0;
        let windowLoaded = false;

        window.addEventListener("load",() => {

            windowLoaded = true;

        });

        function tickPreloader(){

            const ceiling = windowLoaded ? 100 : 90;

            progress +=
                (ceiling - progress) * 0.06 +
                (windowLoaded ? 2 : 0.3);

            progress = Math.min(progress,100);

            if(preloaderFill){
                preloaderFill.style.width = progress + "%";
            }

            if(preloaderPercent){
                preloaderPercent.textContent =
                    Math.round(progress) + "%";
            }

            if(progress >= 99.5 && windowLoaded){

                setTimeout(() => {

                    preloader.classList.add("loaded");
                    document.body.classList.remove("is-loading");

                    preloader.addEventListener(
                        "transitionend",
                        () => preloader.remove(),
                        { once:true }
                    );

                },250);

                return;

            }

            requestAnimationFrame(tickPreloader);

        }

        requestAnimationFrame(tickPreloader);

        // Jaga-jaga: kalau load event entah kenapa tidak pernah
        // terpicu (aset gagal, dsb), paksa selesai setelah 6 detik
        // supaya user tidak terjebak di layar loading selamanya

        setTimeout(() => {

            windowLoaded = true;

        },6000);

    }

}


// ==========================================
// TYPING EFFECT
// ==========================================

const words = [
    "Computer Science Student",
    "Frontend Developer",
    "UI/UX Enthusiast",
    "Web Designer"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

const typing = document.getElementById("typing");

function typeEffect(){

    if(!typing) return;

    const current = words[wordIndex];

    if(!deleting){

        typing.textContent =
            current.substring(0,charIndex);

        charIndex++;

        if(charIndex > current.length){

            deleting = true;

            setTimeout(typeEffect,1200);

            return;
        }

    }else{

        typing.textContent =
            current.substring(0,charIndex);

        charIndex--;

        if(charIndex < 0){

            deleting = false;

            wordIndex =
                (wordIndex + 1) % words.length;

            charIndex = 0;
        }
    }

    setTimeout(
        typeEffect,
        deleting ? 50 : 100
    );
}

typeEffect();


// ==========================================
// ACTIVE MENU SAAT SCROLL
// ==========================================

const sections = document.querySelectorAll(
    "#home, #about, #education, #hobby, #dream, #contact-info"
);

const navLinks =
    document.querySelectorAll(".sidebar nav a");


const observer = new IntersectionObserver(

    (entries) => {

        entries.forEach((entry) => {

            if(entry.isIntersecting){

                const currentId =
                    entry.target.getAttribute("id");

                navLinks.forEach((link) => {

                    link.classList.remove("active");

                    if(
                        link.getAttribute("href") ===
                        "#" + currentId
                    ){

                        link.classList.add("active");

                    }

                });

            }

        });

    },

    {
        rootMargin:"-35% 0px -55% 0px",
        threshold:0
    }

);

sections.forEach((section) => {

    observer.observe(section);

});


// ==========================================
// MENU CLICK
// ==========================================

navLinks.forEach((link) => {

    link.addEventListener("click",function(){

        navLinks.forEach((item) => {

            item.classList.remove("active");

        });

        this.classList.add("active");

    });

});


// ==========================================
// LAGU FAVORIT — playlist 3 lagu di bawah Hobi
// ==========================================
// Tiap kartu (.song-card) punya <audio> dan tombol
// play/pause sendiri. Cuma boleh 1 lagu yang main dalam
// satu waktu: begitu satu diputar, lagu lain otomatis
// dijeda. Tampilan (ikon + equalizer) selalu disinkronkan
// lewat event asli play/pause/ended dari elemen audio,
// bukan dari state yang dijaga manual.

const songCards = document.querySelectorAll(".song-card");
const exploreBtn = document.getElementById("exploreBtn");

function syncSongCardUI(card,audio){

    const isPlaying = !audio.paused;
    const playBtn = card.querySelector(".song-play");
    const icon = playBtn?.querySelector("i");
    const titleEl = card.querySelector(".song-title");

    card.classList.toggle("playing",isPlaying);

    playBtn?.setAttribute(
        "aria-pressed",
        isPlaying ? "true" : "false"
    );

    playBtn?.setAttribute(
        "aria-label",
        (isPlaying ? "Jeda " : "Putar ") + (titleEl?.textContent || "lagu")
    );

    icon?.classList.toggle("fa-play",!isPlaying);
    icon?.classList.toggle("fa-pause",isPlaying);

}

function playSong(card){

    const audio = card.querySelector(".song-audio");

    if(!audio) return;

    // Jeda lagu lain yang mungkin sedang main
    // supaya cuma 1 lagu aktif dalam satu waktu

    songCards.forEach((otherCard) => {

        if(otherCard === card) return;

        const otherAudio =
            otherCard.querySelector(".song-audio");

        otherAudio?.pause();

    });

    audio.play().catch((error) => {

        console.log("Lagu tidak dapat diputar:",error);

    });

}

songCards.forEach((card) => {

    const audio = card.querySelector(".song-audio");
    const playBtn = card.querySelector(".song-play");

    if(!audio || !playBtn) return;

    // Volume dikecilkan supaya jadi backsound halus,
    // bukan lagu utama yang mendominasi

    audio.volume = 0.15;

    ["play","pause","ended"].forEach((eventName) => {

        audio.addEventListener(eventName,() => {

            syncSongCardUI(card,audio);

        });

    });

    playBtn.addEventListener("click",() => {

        if(audio.paused){

            playSong(card);

        }else{

            audio.pause();

        }

    });

    syncSongCardUI(card,audio);

});

// Tombol "Explore" di Hero -> otomatis memutar Lagu Favorit 1
// (kartu lagu pertama), setara dengan menekan tombol play-nya,
// plus efek transisi layar penuh (dilewati jika user minta
// reduced motion)

const pageTransition = document.getElementById("pageTransition");

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ==========================================
// KUNANG-KUNANG SAAT TOMBOL EXPLORE DIKLIK
// ==========================================
// Sebelumnya efek transisi ini pakai ledakan cahaya yang
// terasa terlalu keras/kaku. Sekarang diganti rombongan
// kunang-kunang yang melayang santai dari kiri ke kanan
// layar, tiap ekor punya ukuran, kecepatan, titik awal, dan
// lekukan jalur yang sedikit acak — supaya kesannya organik,
// bukan animasi seragam yang berulang persis sama.

function spawnFireflies(container,count,isNarrowScreen){

    const spawned = [];

    for(let i = 0;i < count;i++){

        const firefly = document.createElement("span");

        firefly.className = "firefly";

        if(isNarrowScreen){

            // Glow lebih tipis di HP: box-shadow dengan blur besar
            // adalah salah satu operasi paling berat buat GPU low-end,
            // jadi di layar sempit kita pangkas radius blur-nya
            firefly.classList.add("firefly--light");

        }

        // Titik mulai vertikal tersebar di seluruh tinggi layar,
        // bukan cuma di satu garis, supaya terasa seperti
        // segerombolan yang santai, bukan barisan rapi

        const startY = Math.random() * 88 + 4;

        // Ukuran & kecepatan sedikit bervariasi supaya tidak
        // semua kunang-kunang terlihat identik

        const size = Math.random() * 3 + 3;
        const duration = Math.random() * 2.2 + 3.4;
        const delay = Math.random() * 1.1;

        // Jarak tempuh horizontal total (sedikit lebih dari
        // lebar layar supaya benar-benar menghilang di kanan)

        const totalDX = window.innerWidth + 140;

        // Lekukan jalur vertikal: naik-turun beberapa kali
        // dengan amplitudo acak, arah bergantian per titik,
        // supaya jalurnya berkelok pelan bukan garis lurus

        const wave = Math.random() * 70 + 35;
        const direction = Math.random() > 0.5 ? 1 : -1;

        firefly.style.setProperty("--start-y",startY + "vh");
        firefly.style.setProperty("--size",size.toFixed(1) + "px");
        firefly.style.setProperty("--dur",duration.toFixed(2) + "s");
        firefly.style.setProperty("--delay",delay.toFixed(2) + "s");

        firefly.style.setProperty(
            "--dx1",(totalDX * 0.26).toFixed(0) + "px"
        );
        firefly.style.setProperty(
            "--dy1",(direction * wave * 0.5).toFixed(0) + "px"
        );

        firefly.style.setProperty(
            "--dx2",(totalDX * 0.54).toFixed(0) + "px"
        );
        firefly.style.setProperty(
            "--dy2",(-direction * wave).toFixed(0) + "px"
        );

        firefly.style.setProperty(
            "--dx3",(totalDX * 0.79).toFixed(0) + "px"
        );
        firefly.style.setProperty(
            "--dy3",(direction * wave * 0.6).toFixed(0) + "px"
        );

        firefly.style.setProperty(
            "--dx4",totalDX.toFixed(0) + "px"
        );
        firefly.style.setProperty(
            "--dy4",((Math.random() - 0.5) * wave).toFixed(0) + "px"
        );

        container.appendChild(firefly);

        spawned.push({ el:firefly,duration,delay });

    }

    return spawned;

}

function playExploreTransition(){

    if(!pageTransition || prefersReducedMotion) return;

    // Bersihkan sisa kunang-kunang dari klik sebelumnya (kalau
    // tombol diklik berkali-kali dengan cepat) sebelum spawn
    // rombongan baru

    pageTransition.innerHTML = "";

    // Di layar sempit (HP), kurangi jumlah kunang-kunang supaya
    // tidak membebani perangkat yang lebih lemah — glow lewat
    // box-shadow itu lumayan berat kalau terlalu banyak elemen
    // dianimasikan bersamaan di HP kelas bawah/mid

    const isNarrowScreen = window.innerWidth < 640;
    const fireflyCount = isNarrowScreen ? 8 : 16;

    const fireflies =
        spawnFireflies(pageTransition,fireflyCount,isNarrowScreen);

    // Cari kunang-kunang dengan waktu selesai (delay + durasi)
    // paling lama, lalu bersihkan semuanya sedikit setelah itu

    const longestLifetime = fireflies.reduce(
        (max,firefly) =>
            Math.max(max,firefly.delay + firefly.duration),
        0
    );

    setTimeout(() => {

        pageTransition.innerHTML = "";

    },(longestLifetime + 0.3) * 1000);

}

if(exploreBtn && songCards.length > 0){

    exploreBtn.addEventListener("click",() => {

        playSong(songCards[0]);

        playExploreTransition();

    });

}


// ==========================================
// HOBBY CARD JATUH SAAT SECTION MASUK
// ==========================================

const hobbySection =
    document.getElementById("hobby");

const hangingCards =
    document.querySelectorAll(".hanging-card");


const hobbyObserver =
    new IntersectionObserver(

        (entries) => {

            entries.forEach((entry) => {

                if(entry.isIntersecting){

                    hangingCards.forEach(
                        (card,index)=>{

                            const dropDelay = index * 130;

                            setTimeout(()=>{

                                card.classList.add("show");

                            },dropDelay);

                            // Impuls ayunan dipicu sedikit setelah
                            // kartu "mendarat" (kira-kira saat animasi
                            // dropCard sudah lewat fase overshoot-nya),
                            // supaya ayunan terasa sebagai reaksi dari
                            // hentakan jatuh, bukan langsung jalan dari 0.

                            setTimeout(()=>{

                                card.dispatchEvent(
                                    new CustomEvent("cardLanded")
                                );

                            },dropDelay + 620);

                        }
                    );

                }else{

                    // Hapus supaya ketika masuk lagi
                    // kartunya jatuh lagi dari atas

                    hangingCards.forEach(
                        (card)=>{

                            card.classList.remove("show");

                        }
                    );

                }

            });

        },

        {
            threshold:0.15
        }

    );


if(hobbySection){

    hobbyObserver.observe(hobbySection);

}


// ==========================================
// AYUNAN KARTU HOBI — PENDULUM PHYSICS
// ==========================================
// Dulu ayunan dibuat lewat CSS @keyframes dengan sudut
// tetap (2°, -3°, 3°, -2°) berjarak waktu sama persis —
// hasilnya terasa seperti metronom, bukan benda fisik.
//
// Sekarang tiap kartu punya simulasi pendulum kecil:
// - "target" adalah sudut yang ditarik oleh pointer
//   (atau 0 kalau pointer menjauh / tidak menyentuh kartu)
// - ada gaya pemulih (seperti gravitasi menarik tali balik
//   ke posisi target) yang sebanding dengan jarak sudut
// - ada redaman (damping) supaya ayunan lama-lama mereda,
//   bukan berosilasi selamanya dengan amplitudo sama
// - ada sedikit "noise" sinusoidal permanen supaya kartu
//   tidak pernah benar-benar diam kaku, mirip kartu yang
//   digantung tali sungguhan yang selalu ada gerakan halus
//   dari udara sekitar
//
// Hasilnya: reaksi lebih empuk, tidak simetris kaku, dan
// tiap kartu punya "kepribadian" ayunan sendiri karena fase
// noise-nya berbeda-beda.

if(!prefersReducedMotion){

    hangingCards.forEach((card,cardIndex)=>{

        const state = {
            angle:0,          // derajat, posisi rotasi saat ini
            angularVel:0,      // kecepatan sudut per frame
            pointerTarget:0,   // sudut yang "ditarik" oleh pointer

            // 3D tilt (rotateX/rotateY) — bukan bagian dari
            // pendulum, jadi dilerp terpisah dengan kecepatan
            // sendiri supaya terasa lebih "menempel" ke kursor
            // dibanding ayunan pendulum yang lebih lambat/berat
            tiltX:0,
            tiltY:0,
            tiltTargetX:0,
            tiltTargetY:0
        };

        const stiffness = 0.018;   // seberapa kuat tali menarik balik
        const damping = 0.965;     // seberapa cepat ayunan mereda
        const noisePhase = cardIndex * 1.7 + Math.random() * 3;

        card.addEventListener("pointermove",(event)=>{

            const rect =
                card.getBoundingClientRect();

            const centerX =
                rect.left + rect.width / 2;

            const centerY =
                rect.top + rect.height / 2;

            const difference =
                event.clientX - centerX;

            state.pointerTarget =
                Math.max(
                    -9,
                    Math.min(
                        9,
                        difference / 14
                    )
                );

            // Tilt 3D: sumbu X kartu (miring depan/belakang)
            // mengikuti posisi vertikal kursor, sumbu Y (miring
            // kiri/kanan) mengikuti posisi horizontal

            const relX =
                (event.clientX - rect.left) / rect.width - 0.5;

            const relY =
                (event.clientY - rect.top) / rect.height - 0.5;

            state.tiltTargetY = relX * 10;
            state.tiltTargetX = -relY * 10;

        });

        card.addEventListener("pointerleave",()=>{

            state.pointerTarget = 0;
            state.tiltTargetX = 0;
            state.tiltTargetY = 0;

        });

        card.addEventListener("cardLanded",()=>{

            // Hentakan awal saat kartu "mendarat" dari jatuhnya —
            // sedikit acak supaya kartu-kartu tidak berayun serempak
            state.angle = -6 + Math.random() * 4;
            state.angularVel = (Math.random() - 0.5) * 2.4;

        });

        function physicsLoop(timestampMs){

            // Gaya pemulih menuju target pointer (0 kalau tidak disentuh)
            const displacement = state.angle - state.pointerTarget;
            const restoringForce = -displacement * stiffness;

            state.angularVel += restoringForce;
            state.angularVel *= damping;

            // Micro-noise permanen supaya kartu tidak pernah benar-benar
            // diam kaku, seperti tertiup angin sangat halus
            state.angularVel +=
                Math.sin(timestampMs / 1400 + noisePhase) * 0.0016;

            state.angle += state.angularVel;

            // Tilt 3D di-lerp menuju target dengan kecepatan
            // sendiri (lebih responsif dari pendulum karena
            // ini murni mengikuti kursor, bukan simulasi fisik)
            state.tiltX += (state.tiltTargetX - state.tiltX) * 0.14;
            state.tiltY += (state.tiltTargetY - state.tiltY) * 0.14;

            if(card.classList.contains("show")){

                card.style.setProperty(
                    "--card-rotation",
                    state.angle.toFixed(3) + "deg"
                );

                card.style.setProperty(
                    "--tilt-x",
                    state.tiltX.toFixed(2) + "deg"
                );

                card.style.setProperty(
                    "--tilt-y",
                    state.tiltY.toFixed(2) + "deg"
                );

            }

            requestAnimationFrame(physicsLoop);

        }

        requestAnimationFrame(physicsLoop);

    });

}


// ==========================================
// CURSOR TRAIL (partikel mengikuti kursor)
// ==========================================
// Canvas fullscreen menggambar partikel kecil setiap kursor
// bergerak, lalu memudarkannya (fade + menyusut) tiap frame.
// Dinonaktifkan total di perangkat sentuh (tidak ada "mouse
// presisi") dan saat reduced-motion diminta, supaya tidak jadi
// beban render yang sia-sia.

const cursorCanvas = document.getElementById("cursorTrail");
const hasFinePointer =
    window.matchMedia("(pointer: fine)").matches;

if(cursorCanvas && hasFinePointer && !prefersReducedMotion){

    const ctx = cursorCanvas.getContext("2d");

    let trailParticles = [];

    const trailColors = [
        "255,138,61",   // orange
        "139,92,246",   // purple
        "56,189,248"    // blue
    ];

    function resizeCursorCanvas(){

        cursorCanvas.width = window.innerWidth;
        cursorCanvas.height = window.innerHeight;

    }

    resizeCursorCanvas();

    window.addEventListener("resize",resizeCursorCanvas);

    let lastSpawnTime = 0;

    window.addEventListener("pointermove",(event) => {

        const now = performance.now();

        // Throttle supaya tidak spawn partikel di setiap
        // pixel gerakan, cukup tiap ~16ms (~60fps)

        if(now - lastSpawnTime < 16) return;

        lastSpawnTime = now;

        for(let i = 0;i < 2;i++){

            trailParticles.push({
                x:event.clientX,
                y:event.clientY,
                vx:(Math.random() - 0.5) * 0.6,
                vy:(Math.random() - 0.5) * 0.6 - 0.15,
                life:1,
                radius:Math.random() * 2.4 + 1.4,
                color:trailColors[
                    Math.floor(Math.random() * trailColors.length)
                ]
            });

        }

        // Batasi jumlah partikel aktif supaya tidak membengkak
        // tanpa henti kalau kursor digerakkan terus-menerus

        if(trailParticles.length > 160){

            trailParticles.splice(
                0,
                trailParticles.length - 160
            );

        }

    });

    function renderCursorTrail(){

        ctx.clearRect(
            0,
            0,
            cursorCanvas.width,
            cursorCanvas.height
        );

        trailParticles.forEach((particle) => {

            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.018;
            particle.radius *= 0.985;

        });

        trailParticles =
            trailParticles.filter((particle) => particle.life > 0);

        trailParticles.forEach((particle) => {

            const alpha = Math.max(particle.life,0);

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                Math.max(particle.radius,0),
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(${particle.color},${alpha * 0.55})`;

            ctx.shadowBlur = 8;
            ctx.shadowColor = `rgba(${particle.color},${alpha})`;

            ctx.fill();

        });

        requestAnimationFrame(renderCursorTrail);

    }

    requestAnimationFrame(renderCursorTrail);

}


// ==========================================
// CUSTOM CURSOR (titik + cincin)
// ==========================================
// Titik kecil mengikuti kursor secara instan (posisi asli),
// sementara cincin di luarnya di-lerp sedikit lebih lambat
// supaya terasa "menyusul" — kesan lebih hidup daripada
// menempel persis di posisi yang sama. Membesar otomatis saat
// hover di atas elemen interaktif (link, tombol, kartu).

const customCursor = document.getElementById("customCursor");

if(customCursor && hasFinePointer){

    document.body.classList.add("has-custom-cursor");

    const dot = customCursor.querySelector(".custom-cursor-dot");
    const ring = customCursor.querySelector(".custom-cursor-ring");

    const cursorState = {
        x:window.innerWidth / 2,
        y:window.innerHeight / 2,
        ringX:window.innerWidth / 2,
        ringY:window.innerHeight / 2
    };

    window.addEventListener("pointermove",(event) => {

        cursorState.x = event.clientX;
        cursorState.y = event.clientY;

        customCursor.classList.remove("cursor-hidden");

    });

    window.addEventListener("pointerleave",() => {

        customCursor.classList.add("cursor-hidden");

    });

    const interactiveSelector =
        "a, button, .hobby-card, .song-card, .tilt-el, input, textarea";

    document.addEventListener("pointerover",(event) => {

        if(event.target.closest(interactiveSelector)){

            customCursor.classList.add("cursor-hover");

        }

    });

    document.addEventListener("pointerout",(event) => {

        if(event.target.closest(interactiveSelector)){

            customCursor.classList.remove("cursor-hover");

        }

    });

    function renderCustomCursor(){

        if(dot){

            dot.style.transform =
                `translate(${cursorState.x}px,${cursorState.y}px) translate(-50%,-50%)`;

        }

        // Cincin di-lerp menyusul titik, bukan langsung nempel,
        // supaya gerakannya terasa lebih "elastis"

        cursorState.ringX +=
            (cursorState.x - cursorState.ringX) * 0.18;

        cursorState.ringY +=
            (cursorState.y - cursorState.ringY) * 0.18;

        if(ring){

            ring.style.transform =
                `translate(${cursorState.ringX}px,${cursorState.ringY}px) translate(-50%,-50%)`;

        }

        requestAnimationFrame(renderCustomCursor);

    }

    requestAnimationFrame(renderCustomCursor);

}


// ==========================================
// 3D TILT EFFECT — kartu umum
// ==========================================
// Dipakai untuk semua elemen ber-class "tilt-el" (info-card,
// education-card, contact card, image-frame About). Setiap
// elemen dapat simulasi ringan sendiri: target tilt dihitung
// dari posisi kursor relatif terhadap elemen, lalu di-lerp
// menuju CSS variable --tilt-x / --tilt-y / --tilt-lift /
// --tilt-scale supaya gerakannya empuk, bukan patah-patah
// mengikuti event pointermove mentah-mentah.

if(!prefersReducedMotion){

    document.querySelectorAll(".tilt-el").forEach((el) => {

        const maxTilt =
            parseFloat(el.dataset.tiltMax || "8");

        const tilt = {
            x:0,
            y:0,
            lift:0,
            scale:1,
            targetX:0,
            targetY:0,
            targetLift:0,
            targetScale:1
        };

        el.addEventListener("pointermove",(event) => {

            const rect = el.getBoundingClientRect();

            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;

            tilt.targetY = relX * maxTilt;
            tilt.targetX = -relY * maxTilt;
            tilt.targetLift = -6;
            tilt.targetScale = 1.02;

        });

        el.addEventListener("pointerleave",() => {

            tilt.targetX = 0;
            tilt.targetY = 0;
            tilt.targetLift = 0;
            tilt.targetScale = 1;

        });

        function tiltLoop(){

            tilt.x += (tilt.targetX - tilt.x) * 0.12;
            tilt.y += (tilt.targetY - tilt.y) * 0.12;
            tilt.lift += (tilt.targetLift - tilt.lift) * 0.12;
            tilt.scale += (tilt.targetScale - tilt.scale) * 0.12;

            el.style.setProperty("--tilt-x",tilt.x.toFixed(2) + "deg");
            el.style.setProperty("--tilt-y",tilt.y.toFixed(2) + "deg");
            el.style.setProperty("--tilt-lift",tilt.lift.toFixed(2) + "px");
            el.style.setProperty("--tilt-scale",tilt.scale.toFixed(3));

            requestAnimationFrame(tiltLoop);

        }

        requestAnimationFrame(tiltLoop);

    });

}


// ==========================================
// PARALLAX HERO
// ==========================================

const heroImage =
    document.querySelector(".hero-img");

window.addEventListener(
    "mousemove",
    (event)=>{

        if(!heroImage) return;

        const x =
            (event.clientX / window.innerWidth - .5)
            * 8;

        const y =
            (event.clientY / window.innerHeight - .5)
            * 8;

        heroImage.style.transform =
            `scale(1.05) translate(${x}px, ${y}px)`;

    }
);
