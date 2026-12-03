
require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { createClient } = require("@supabase/supabase-js");

const prisma = new PrismaClient();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error("SUPABASE_URL atau SUPABASE_SECRET_KEY belum diisi.");
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

const DEMO_EMAIL = process.env.DEMO_USER_EMAIL;
const DEMO_PASSWORD = process.env.DEMO_USER_PASSWORD;

const ARENA_ID = (n) =>
    `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const CANDIDATE_ID = (n) =>
    `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const GIFTS = [
    {
        id: "30000000-0000-4000-8000-000000000001",
        name: "Rose",
        imageUrl: "/images/gifts/rose.png",
        price: 5000,
        voteValue: 1,
    },
    {
        id: "30000000-0000-4000-8000-000000000002",
        name: "T-Rex",
        imageUrl: "/images/gifts/trex.png",
        price: 10000,
        voteValue: 5,
    },
    {
        id: "30000000-0000-4000-8000-000000000003",
        name: "Diamond",
        imageUrl: "/images/gifts/diamond.png",
        price: 20000,
        voteValue: 10,
    },
    {
        id: "30000000-0000-4000-8000-000000000004",
        name: "Lion",
        imageUrl: "/images/gifts/lion.png",
        price: 50000,
        voteValue: 20,
    },
];

// Kuantitas gift: [Rose, T-Rex, Diamond, Lion]
const ARENAS = [
    {
        id: 1,
        name: "NEXORA ESPORTS CHAMPIONSHIP 2027",
        description:
            "Kompetisi esports untuk mencari pemain terbaik. Dukung jagoanmu dan bawa mereka menuju kemenangan.",
        bannerUrl:
            "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1600&q=85",
        status: "LIVE",
        candidates: [
            ["Raven", "Strategic player dengan kemampuan membaca permainan.", "men/32.jpg"],
            ["Axel", "Agresif, cepat, dan berani mengambil risiko.", "men/44.jpg"],
            ["Kai", "Pemain konsisten dengan mekanik permainan kuat.", "men/75.jpg"],
            ["Nara", "Membawa strategi dan kreativitas di setiap pertandingan.", "women/44.jpg"],
            ["Zayn", "Rising star dengan potensi menjadi juara.", "men/52.jpg"],
            ["Mika", "Pemain serba bisa yang siap menghadapi tantangan.", "women/68.jpg"],
        ],
        votes: [
            [5, 2, 3, 8],
            [10, 3, 2, 5],
            [8, 2, 2, 4],
            [5, 2, 1, 3],
            [4, 1, 1, 2],
            [3, 1, 1, 1],
        ],
    },
    {
        id: 2,
        name: "NUSANTARA CREATIVE AWARDS 2027",
        description:
            "Ajang apresiasi talenta kreatif Indonesia. Kenali karya terbaik dan dukung kreator pilihanmu.",
        bannerUrl:
            "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1600&q=85",
        status: "LIVE",
        candidates: [
            ["Aurelia", "Visual artist dengan karakter karya yang kuat.", "women/21.jpg"],
            ["Dimas", "Creative director dengan ide segar dan berani.", "men/22.jpg"],
            ["Sasha", "Digital creator dengan pendekatan visual unik.", "women/32.jpg"],
            ["Raka", "Fotografer muda dengan perspektif berbeda.", "men/46.jpg"],
            ["Keira", "Illustrator dengan gaya artistik ekspresif.", "women/55.jpg"],
            ["Bima", "Motion designer yang menggabungkan teknologi dan seni.", "men/61.jpg"],
        ],
        votes: [
            [12, 4, 3, 6],
            [8, 3, 2, 4],
            [10, 2, 2, 3],
            [6, 2, 1, 3],
            [5, 1, 1, 2],
            [3, 1, 1, 1],
        ],
    },
    {
        id: 3,
        name: "RISING STAR TALENT BATTLE 2027",
        description:
            "Panggung bagi talenta baru untuk menunjukkan kemampuan dan merebut perhatian publik.",
        bannerUrl:
            "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1600&q=85",
        status: "LIVE",
        candidates: [
            ["Arsen", "Performer dengan karakter panggung yang kuat.", "men/18.jpg"],
            ["Luna", "Penyanyi dengan karakter vokal yang khas.", "women/18.jpg"],
            ["Ethan", "Penari dengan energi dan teknik luar biasa.", "men/29.jpg"],
            ["Celine", "Performer kreatif dengan gaya unik.", "women/29.jpg"],
            ["Noah", "Musisi muda dengan potensi besar.", "men/36.jpg"],
            ["Alya", "Talenta baru dengan penampilan memukau.", "women/36.jpg"],
        ],
        votes: [
            [15, 5, 4, 7],
            [10, 4, 3, 5],
            [8, 3, 2, 4],
            [7, 2, 2, 3],
            [5, 2, 1, 2],
            [3, 1, 1, 1],
        ],
    },
    {
        id: 4,
        name: "BATTLE OF CAMPUS CREATORS 2027",
        description:
            "Kompetisi kreator kampus. Bersiaplah menyaksikan generasi kreatif berikutnya.",
        bannerUrl:
            "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1600&q=85",
        status: "UPCOMING",
        candidates: [
            ["Farel", "Digital creator dari generasi kampus.", "men/40.jpg"],
            ["Nadine", "Kreator dengan ide dan perspektif segar.", "women/40.jpg"],
            ["Rizky", "Video creator dengan storytelling kuat.", "men/41.jpg"],
            ["Clara", "Creative talent dengan gaya visual khas.", "women/41.jpg"],
            ["Daffa", "Content creator yang inovatif dan ekspresif.", "men/42.jpg"],
            ["Tania", "Kreator muda dengan banyak potensi.", "women/42.jpg"],
        ],
        votes: null,
    },
];

function getPortrait(path) {
    return `https://randomuser.me/api/portraits/${path}`;
}

// 1. Cleanup data demo lama


async function cleanupOldDemoData() {
    console.log("\n[1/5] Membersihkan data arena lama...");

    const oldArenaIds = [1, 2, 3, 4, 11, 12].map(ARENA_ID);

    const oldCandidateIds = Array.from(
        { length: 26 },
        (_, i) => CANDIDATE_ID(i + 1)
    );

    // Ambil kandidat dari arena lama dan kandidat seed lama.
    const candidates = await prisma.candidate.findMany({
        where: {
            OR: [
                { id: { in: oldCandidateIds } },
                { arenaId: { in: oldArenaIds } },
            ],
        },
        select: { id: true },
    });

    const candidateIds = candidates.map((c) => c.id);

    // Hapus item transaksi terlebih dahulu.
    if (candidateIds.length > 0) {
        const orders = await prisma.giftOrder.findMany({
            where: {
                candidateId: { in: candidateIds },
            },
            select: { id: true },
        });

        const orderIds = orders.map((order) => order.id);

        if (orderIds.length > 0) {
            await prisma.giftOrderItem.deleteMany({
                where: { orderId: { in: orderIds } },
            });

            await prisma.giftOrder.deleteMany({
                where: { id: { in: orderIds } },
            });
        }

        await prisma.candidate.deleteMany({
            where: { id: { in: candidateIds } },
        });
    }

    await prisma.arena.deleteMany({
        where: { id: { in: oldArenaIds } },
    });

    console.log("Arena dan transaksi voting lama berhasil dibersihkan.");
}



// 2. Buat atau gunakan akun juri
async function ensureDemoUser() {
    console.log("\n[2/5] Menyiapkan akun demo juri...");

    if (!DEMO_EMAIL || !DEMO_PASSWORD) {
        throw new Error("DEMO_USER_EMAIL dan DEMO_USER_PASSWORD wajib diisi.");
    }

    if (DEMO_PASSWORD.length < 8) {
        throw new Error("Password demo minimal 8 karakter.");
    }

    const { data, error } = await supabase.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
    });

    if (error) throw error;

    let authUser = data.users.find(
        (user) => user.email?.toLowerCase() === DEMO_EMAIL.toLowerCase()
    );

    if (!authUser) {
        const { data: created, error: createError } =
            await supabase.auth.admin.createUser({
                email: DEMO_EMAIL,
                password: DEMO_PASSWORD,
                email_confirm: true,
                user_metadata: {
                    full_name: "Juri Demo",
                },
            });

        if (createError) throw createError;

        authUser = created.user;
    } else {
        // Pastikan password demo sesuai dengan .env.
        const { error: updateError } =
            await supabase.auth.admin.updateUserById(authUser.id, {
                password: DEMO_PASSWORD,
                email_confirm: true,
                user_metadata: {
                    ...authUser.user_metadata,
                    full_name: "Juri Demo",
                },
            });

        if (updateError) throw updateError;
    }

    await prisma.profile.upsert({
        where: { id: authUser.id },
        update: {
            fullName: "Juri Demo",
        },
        create: {
            id: authUser.id,
            fullName: "Juri Demo",
        },
    });

    console.log(`Akun juri siap: ${DEMO_EMAIL}`);

    return authUser.id;
}

// 3. Buat katalog gift
async function seedGifts() {
    console.log("\n[3/5] Menyiapkan katalog gift...");

    for (const gift of GIFTS) {
        await prisma.gift.upsert({
            where: { id: gift.id },
            update: {
                name: gift.name,
                imageUrl: gift.imageUrl,
                price: gift.price,
                voteValue: gift.voteValue,
                isActive: true,
            },
            create: gift,
        });
    }

    console.log("4 gift berhasil disiapkan.");
}

// 4. Buat arena dan kandidat
async function seedArenas() {
    console.log("\n[4/5] Membuat arena dan kandidat...");

    const now = Date.now();

    const liveStart = new Date(now - 24 * 60 * 60 * 1000);
    const liveEnd = new Date(now + 7 * 24 * 60 * 60 * 1000);

    const upcomingStart = new Date(now + 3 * 24 * 60 * 60 * 1000);
    const upcomingEnd = new Date(now + 10 * 24 * 60 * 60 * 1000);

    const seededCandidates = [];

    for (const arenaData of ARENAS) {
        const arena = await prisma.arena.create({
            data: {
                id: ARENA_ID(arenaData.id),
                name: arenaData.name,
                description: arenaData.description,
                bannerUrl: arenaData.bannerUrl,
                status: arenaData.status,
                startAt:
                    arenaData.status === "LIVE" ? liveStart : upcomingStart,
                endAt:
                    arenaData.status === "LIVE" ? liveEnd : upcomingEnd,
            },
        });

        for (let i = 0; i < arenaData.candidates.length; i++) {
            const [name, description, photo] = arenaData.candidates[i];

            const candidate = await prisma.candidate.create({
                data: {
                    id: CANDIDATE_ID((arenaData.id - 1) * 6 + i + 1),
                    arenaId: arena.id,
                    name,
                    description,
                    photoUrl: getPortrait(photo),
                },
            });

            seededCandidates.push({
                candidate,
                arenaData,
                candidateIndex: i,
            });
        }
    }

    console.log("4 arena dan 24 kandidat berhasil dibuat.");

    return seededCandidates;
}

// 5. Buat transaksi voting simulasi
async function seedVotes(seededCandidates, userId) {
    console.log("\n[5/5] Membuat transaksi simulasi...");

    for (const entry of seededCandidates) {
        const { candidate, arenaData, candidateIndex } = entry;

        // UPCOMING tidak memiliki transaksi.
        if (!arenaData.votes) continue;

        const quantities = arenaData.votes[candidateIndex];

        const items = GIFTS
            .map((gift, index) => ({
                gift,
                quantity: quantities[index],
            }))
            .filter((item) => item.quantity > 0);

        const totalAmount = items.reduce(
            (sum, item) => sum + item.gift.price * item.quantity,
            0
        );

        const totalVotes = items.reduce(
            (sum, item) => sum + item.gift.voteValue * item.quantity,
            0
        );

        const order = await prisma.giftOrder.create({
            data: {
                userId,
                candidateId: candidate.id,
                referenceId: `AJM-SEED-${candidate.id}`,
                totalAmount,
                totalVotes,
                status: "PAID",
                paidAt: new Date(),
            },
        });

        await prisma.giftOrderItem.createMany({
            data: items.map((item) => ({
                orderId: order.id,
                giftId: item.gift.id,
                quantity: item.quantity,
                unitPrice: item.gift.price,
                unitVoteValue: item.gift.voteValue,
                subtotal: item.gift.price * item.quantity,
                totalVotes: item.gift.voteValue * item.quantity,
            })),
        });
    }

    console.log("Transaksi simulasi berhasil dibuat.");
}

async function main() {
    console.log("==================================");
    console.log(" AJAK MAIN - FINAL DEMO SEED");
    console.log("==================================");

    await cleanupOldDemoData();

    const demoUserId = await ensureDemoUser();

    await seedGifts();

    const candidates = await seedArenas();

    await seedVotes(candidates, demoUserId);

    console.log("\n==================================");
    console.log(" SEED BERHASIL");
    console.log("==================================");
    console.log("Arena          : 4");
    console.log("Kandidat       : 24");
    console.log("Gift           : 4");
    console.log("Arena LIVE     : 3");
    console.log("Arena UPCOMING : 1");
    console.log("Akun juri      : " + DEMO_EMAIL);
    console.log("==================================");
}

main()
    .catch((error) => {
        console.error("\nSEED GAGAL:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
