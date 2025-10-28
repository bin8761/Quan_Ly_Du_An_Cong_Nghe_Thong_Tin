import { PrismaClient, Prisma, Role, ProductCategory } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

const DEFAULT_ADMIN = {
  email: process.env.SEED_ADMIN_EMAIL ?? "admin@beveragehub.local",
  password: process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!",
  fullName: process.env.SEED_ADMIN_NAME ?? "BeverageHub Admin",
  phone: process.env.SEED_ADMIN_PHONE ?? null
};

function resolveSaltRounds(): number {
  const saltSource = process.env.SEED_ADMIN_SALT_ROUNDS ?? process.env.BCRYPT_SALT_ROUNDS;
  if (!saltSource) {
    return 12;
  }

  const parsed = Number(saltSource);
  if (Number.isFinite(parsed) && parsed >= 4) {
    return parsed;
  }

  console.warn(`[seed] Invalid salt rounds value (${saltSource}). Falling back to 12.`);
  return 12;
}

const SALT_ROUNDS = resolveSaltRounds();
const FORCE_RESET = (process.env.SEED_ADMIN_FORCE_RESET ?? "").toLowerCase() === "true";

async function ensureDefaultAdmin() {
  const existingAdmin = await prisma.user.findUnique({
    where: { email: DEFAULT_ADMIN.email }
  });

  if (existingAdmin) {
    const updateData: Prisma.UserUpdateInput = {};
    let shouldUpdate = false;

    if (existingAdmin.role !== Role.ADMIN) {
      updateData.role = Role.ADMIN;
      shouldUpdate = true;
    }

    if (FORCE_RESET) {
      updateData.passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, SALT_ROUNDS);
      shouldUpdate = true;
    }

    if (shouldUpdate) {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: updateData
      });
      console.log("[seed] Default admin account updated.");
    } else {
      console.log("[seed] Default admin already present. No changes applied.");
    }

    return;
  }

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, SALT_ROUNDS);

  await prisma.user.create({
    data: {
      email: DEFAULT_ADMIN.email,
      passwordHash,
      fullName: DEFAULT_ADMIN.fullName,
      phone: DEFAULT_ADMIN.phone,
      role: Role.ADMIN,
      failedAttempts: 0
    }
  });

  console.log("[seed] Default admin account created.");
}

async function seedProducts() {
  const sampleProducts = [
    // ========== NƯỚC NGỌT (SOFT_DRINK) ==========
    {
      name: "Coca Cola 330ml",
      description: "Nước ngọt có ga Coca Cola chai 330ml, hương vị cola đặc trưng, sảng khoái",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Coca Cola",
      imageUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5C9b8wXzDGz8xqxoF_Rqw7wQxn5xYx5nQnA&s",
      stock: 150
    },
    {
      name: "Coca Cola 1.5L",
      description: "Nước ngọt có ga Coca Cola chai lớn 1.5 lít, tiết kiệm cho gia đình",
      price: 22000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Coca Cola",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76460/bhx/nuoc-ngot-coca-cola-vi-nguyen-ban-chai-15-lit-202105060938272332.jpg",
      stock: 80
    },
    {
      name: "Pepsi 330ml",
      description: "Nước ngọt có ga Pepsi chai 330ml, vị ngọt thanh, cực sảng khoái",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Pepsi",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76466/bhx/nuoc-ngot-pepsi-cola-lon-330ml-202211070940357193.jpg",
      stock: 120
    },
    {
      name: "Pepsi 1.5L",
      description: "Nước ngọt có ga Pepsi chai lớn 1.5 lít",
      price: 22000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Pepsi",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76464/bhx/nuoc-ngot-pepsi-cola-chai-15-lit-202105070847106908.jpg",
      stock: 70
    },
    {
      name: "Sprite 330ml",
      description: "Nước ngọt có ga Sprite chai 330ml, vị chanh tươi mát",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Sprite",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76481/bhx/nuoc-ngot-sprite-huong-chanh-lon-330ml-202211071355131315.jpg",
      stock: 140
    },
    {
      name: "Sprite 1.5L",
      description: "Nước ngọt có ga Sprite chai lớn 1.5 lít, giải khát tuyệt vời",
      price: 22000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Sprite",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76479/bhx/nuoc-ngot-sprite-huong-chanh-chai-15-lit-202105141655577162.jpg",
      stock: 65
    },
    {
      name: "Fanta Cam 330ml",
      description: "Nước ngọt có ga Fanta vị cam chai 330ml, ngọt ngào sảng khoái",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Fanta",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76471/bhx/nuoc-ngot-fanta-huong-cam-lon-330ml-202211071355181083.jpg",
      stock: 110
    },
    {
      name: "7Up 330ml",
      description: "Nước ngọt có ga 7Up chai 330ml, vị chanh tươi mát không calo",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "7Up",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/79085/bhx/nuoc-ngot-7-up-huong-chanh-lon-330ml-202211071355093255.jpg",
      stock: 100
    },
    {
      name: "Mirinda Cam 330ml",
      description: "Nước ngọt có ga Mirinda vị cam chai 330ml",
      price: 12000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Mirinda",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/76475/bhx/nuoc-ngot-mirinda-huong-cam-lon-330ml-202211071354582842.jpg",
      stock: 95
    },
    {
      name: "Schweppes Soda 330ml",
      description: "Nước soda Schweppes chai 330ml, thanh khiết sảng khoái",
      price: 15000,
      category: ProductCategory.SOFT_DRINK,
      brand: "Schweppes",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2443/228809/bhx/nuoc-soda-schweppes-330ml-202007221512518874.jpg",
      stock: 60
    },
    
    // ========== NƯỚC TĂNG LỰC (ENERGY_DRINK) ==========
    {
      name: "Red Bull 250ml",
      description: "Nước tăng lực Red Bull lon 250ml, bổ sung năng lượng tức thì",
      price: 25000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Red Bull",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/76477/bhx/nuoc-tang-luc-redbull-vi-regular-lon-250ml-202210111511244906.jpg",
      stock: 80
    },
    {
      name: "Red Bull 330ml",
      description: "Nước tăng lực Red Bull lon 330ml, size lớn hơn",
      price: 30000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Red Bull",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/194633/bhx/nuoc-tang-luc-red-bull-thai-lan-lon-330ml-202210111510423699.jpg",
      stock: 60
    },
    {
      name: "Sting Dâu 320ml",
      description: "Nước tăng lực Sting vị dâu lon 320ml, tăng sức đề kháng",
      price: 15000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Sting",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/76483/bhx/nuoc-tang-luc-sting-dau-320ml-202207291518028725.jpg",
      stock: 100
    },
    {
      name: "Sting Vàng 320ml",
      description: "Nước tăng lực Sting vàng (Gold Rush) lon 320ml",
      price: 15000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Sting",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/218719/bhx/nuoc-tang-luc-sting-vang-lon-320ml-202210111513516997.jpg",
      stock: 110
    },
    {
      name: "Monster Energy 500ml",
      description: "Nước tăng lực Monster Energy lon 500ml, năng lượng bùng nổ",
      price: 35000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Monster",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/271037/bhx/nuoc-tang-luc-monster-energy-xanh-la-500ml-202210111515063449.jpg",
      stock: 50
    },
    {
      name: "Number 1 Energy 330ml",
      description: "Nước tăng lực Number 1 lon 330ml",
      price: 12000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Number 1",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/76482/bhx/nuoc-tang-luc-number-1-330ml-202210111509511893.jpg",
      stock: 90
    },
    {
      name: "Redbull Plus 250ml",
      description: "Nước tăng lực Red Bull Plus lon 250ml, không đường",
      price: 25000,
      category: ProductCategory.ENERGY_DRINK,
      brand: "Red Bull",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/3226/88384/bhx/thung-24-lon-nuoc-tang-luc-redbull-plus-250ml-202103090938257251.jpg",
      stock: 45
    },
    
    // ========== NƯỚC ÉP (JUICE) ==========
    {
      name: "Nước Ép Cam Tươi 1L",
      description: "Nước ép cam tươi nguyên chất 100% không đường, vitamin C dồi dào",
      price: 50000,
      category: ProductCategory.JUICE,
      brand: "Tropicana",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2480/84550/bhx/nuoc-ep-cam-tuoi-nguyen-chat-100-tropicana-1-lit-202303241550021177.jpg",
      stock: 40
    },
    {
      name: "Nước Ép Cam 330ml",
      description: "Nước ép cam tươi chai nhỏ 330ml, tiện lợi mang theo",
      price: 25000,
      category: ProductCategory.JUICE,
      brand: "Tropicana",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2480/84551/bhx/nuoc-ep-cam-tuoi-nguyen-chat-100-tropicana-330ml-202303241607212978.jpg",
      stock: 60
    },
    {
      name: "Nước Ép Táo 500ml",
      description: "Nước ép táo tươi 500ml, giàu chất xơ và vitamin",
      price: 30000,
      category: ProductCategory.JUICE,
      brand: "Minute Maid",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2480/271812/bhx/nuoc-ep-tao-minute-maid-pet-350ml-202105141033424606.jpg",
      stock: 50
    },
    {
      name: "Nước Ép Nho 1L",
      description: "Nước ép nho đỏ nguyên chất 1 lít, chống oxy hóa tuyệt vời",
      price: 55000,
      category: ProductCategory.JUICE,
      brand: "Welch's",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2480/236623/bhx/nuoc-ep-nho-welchs-pet-1-lit-202012251104177618.jpg",
      stock: 35
    },
    {
      name: "Nước Ép Dứa 500ml",
      description: "Nước ép dứa tươi 500ml, ngọt thanh mát lạnh",
      price: 28000,
      category: ProductCategory.JUICE,
      brand: "Tropicana",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2480/227630/bhx/nuoc-ep-dua-tuoi-nguyen-chat-100-tropicana-330ml-202101140918113379.jpg",
      stock: 45
    },
    {
      name: "Nước Ép Dưa Hấu 500ml",
      description: "Nước ép dưa hấu tươi mát 500ml, giải nhiệt mùa hè",
      price: 25000,
      category: ProductCategory.JUICE,
      brand: "Fresh",
      imageUrl: "https://product.hstatic.net/200000356473/product/nuoc-ep-dua-hau-500ml_4b7e59a6b2134b11bed69e6fe03c0b96_grande.jpg",
      stock: 30
    },
    {
      name: "Nước Ép Cà Rót 330ml",
      description: "Nước ép cà rốt tươi 330ml, tốt cho mắt và da",
      price: 22000,
      category: ProductCategory.JUICE,
      brand: "Fresh",
      imageUrl: "https://product.hstatic.net/200000356473/product/nuoc-ep-ca-rot-330ml_88909e61e49f47faa8adfee9a0cfeed4_grande.jpg",
      stock: 40
    },
    
    // ========== NƯỚC SUỐI (WATER) ==========
    {
      name: "Nước Suối Aquafina 500ml",
      description: "Nước suối tinh khiết Aquafina chai 500ml, 7 bước lọc",
      price: 8000,
      category: ProductCategory.WATER,
      brand: "Aquafina",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76500/bhx/nuoc-tinh-khiet-aquafina-500ml-202301131130161089.jpg",
      stock: 300
    },
    {
      name: "Nước Suối Aquafina 1.5L",
      description: "Nước suối tinh khiết Aquafina chai lớn 1.5 lít",
      price: 15000,
      category: ProductCategory.WATER,
      brand: "Aquafina",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76498/bhx/nuoc-tinh-khiet-aquafina-15-lit-202301131127596621.jpg",
      stock: 200
    },
    {
      name: "Nước Suối Lavie 500ml",
      description: "Nước suối tinh khiết Lavie chai 500ml, từ nguồn nước ngầm sạch",
      price: 8000,
      category: ProductCategory.WATER,
      brand: "Lavie",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76502/bhx/nuoc-tinh-khiet-lavie-500ml-202301131131424653.jpg",
      stock: 280
    },
    {
      name: "Nước Suối Lavie 1.5L",
      description: "Nước suối tinh khiết Lavie chai lớn 1.5 lít",
      price: 15000,
      category: ProductCategory.WATER,
      brand: "Lavie",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76504/bhx/nuoc-tinh-khiet-lavie-15-lit-202301131134056419.jpg",
      stock: 180
    },
    {
      name: "Nước Khoáng Vĩnh Hảo 500ml",
      description: "Nước khoáng thiên nhiên Vĩnh Hảo chai 500ml, giàu khoáng chất",
      price: 10000,
      category: ProductCategory.WATER,
      brand: "Vĩnh Hảo",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76506/bhx/nuoc-khoang-vinh-hao-500ml-202301131137032382.jpg",
      stock: 250
    },
    {
      name: "Nước Khoáng Vĩnh Hảo 1.5L",
      description: "Nước khoáng thiên nhiên Vĩnh Hảo chai lớn 1.5 lít",
      price: 18000,
      category: ProductCategory.WATER,
      brand: "Vĩnh Hảo",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76508/bhx/nuoc-khoang-vinh-hao-15-lit-202301131140012885.jpg",
      stock: 150
    },
    {
      name: "Nước Dasani 500ml",
      description: "Nước tinh khiết Dasani chai 500ml với khoáng chất tự nhiên",
      price: 9000,
      category: ProductCategory.WATER,
      brand: "Dasani",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2564/76510/bhx/nuoc-tinh-khiet-dasani-500ml-202301131142002768.jpg",
      stock: 220
    },
    
    // ========== TRÀ (TEA) ==========
    {
      name: "Trà Xanh Không Độ 500ml",
      description: "Trà xanh không đường chai 500ml, thanh mát giải nhiệt",
      price: 15000,
      category: ProductCategory.TEA,
      brand: "Không Độ",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/79430/bhx/tra-xanh-khong-do-500ml-202009141511172629.jpg",
      stock: 120
    },
    {
      name: "Trà Ô Long Tea+ 500ml",
      description: "Trà ô long Tea+ chai 500ml, hương thơm đặc trưng",
      price: 18000,
      category: ProductCategory.TEA,
      brand: "Tea+",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/76497/bhx/tra-o-long-tea-plus-500ml-202105291005413458.jpg",
      stock: 100
    },
    {
      name: "Trà Đào Không Độ 500ml",
      description: "Trà đào không đường chai 500ml, thơm mát tự nhiên",
      price: 15000,
      category: ProductCategory.TEA,
      brand: "Không Độ",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/221946/bhx/tra-dao-khong-do-500ml-202105291017227666.jpg",
      stock: 110
    },
    {
      name: "Trà Vải Không Độ 500ml",
      description: "Trà vải không đường chai 500ml, ngọt thanh tự nhiên",
      price: 15000,
      category: ProductCategory.TEA,
      brand: "Không Độ",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/221941/bhx/tra-vai-khong-do-500ml-202105291020087116.jpg",
      stock: 105
    },
    {
      name: "Trà Lipton Chanh 330ml",
      description: "Trà Lipton vị chanh chai 330ml, sảng khoái mọi lúc",
      price: 12000,
      category: ProductCategory.TEA,
      brand: "Lipton",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/76493/bhx/tra-chanh-lipton-330ml-202105291011043966.jpg",
      stock: 90
    },
    {
      name: "Trà Lipton Đào 330ml",
      description: "Trà Lipton vị đào chai 330ml, ngọt ngào dễ uống",
      price: 12000,
      category: ProductCategory.TEA,
      brand: "Lipton",
      imageUrl: "https://cdn.tgdd.vn/Products/Images/2525/76495/bhx/tra-dao-lipton-330ml-202105291013156652.jpg",
      stock: 85
    },
    
    // ========== CÀ PHÊ (COFFEE) ==========
    {
      name: "Cà Phê Sữa Đá Highlands 250ml",
      description: "Cà phê sữa đá lon 250ml, đậm đà hương vị Việt",
      price: 15000,
      category: ProductCategory.COFFEE,
      brand: "Highlands Coffee",
      imageUrl: "https://placehold.co/300x300/8B4513/FFFFFF?text=Highlands+Coffee",
      stock: 80
    },
    {
      name: "Cà Phê Đen Không Đường 250ml",
      description: "Cà phê đen nguyên chất không đường lon 250ml, đậm đà",
      price: 12000,
      category: ProductCategory.COFFEE,
      brand: "Vinacafe",
      imageUrl: "https://placehold.co/300x300/3E2723/FFFFFF?text=Vinacafe+Den",
      stock: 75
    },
    {
      name: "Cà Phê Sữa Nóng 250ml",
      description: "Cà phê sữa nóng lon 250ml, ấm áp ngọt ngào",
      price: 15000,
      category: ProductCategory.COFFEE,
      brand: "Vinacafe",
      imageUrl: "https://placehold.co/300x300/A0522D/FFFFFF?text=Vinacafe+Sua",
      stock: 70
    },
    {
      name: "Cà Phê Đen Đá 250ml",
      description: "Cà phê đen đá lon 250ml, tỉnh táo sảng khoái",
      price: 12000,
      category: ProductCategory.COFFEE,
      brand: "Vinacafe",
      imageUrl: "https://placehold.co/300x300/4E342E/FFFFFF?text=Ca+Phe+Den+Da",
      stock: 72
    },
    {
      name: "Cappuccino 250ml",
      description: "Cà phê cappuccino lon 250ml, kem sữa béo ngậy",
      price: 18000,
      category: ProductCategory.COFFEE,
      brand: "Nescafe",
      imageUrl: "https://placehold.co/300x300/D2691E/FFFFFF?text=Cappuccino",
      stock: 60
    },
    {
      name: "Latte Macchiato 250ml",
      description: "Cà phê latte macchiato lon 250ml, nhẹ nhàng thanh tao",
      price: 18000,
      category: ProductCategory.COFFEE,
      brand: "Nescafe",
      imageUrl: "https://placehold.co/300x300/CD853F/FFFFFF?text=Latte+Macchiato",
      stock: 55
    },
    
    // ========== NƯỚC THỂ THAO (SPORTS_DRINK) ==========
    {
      name: "Gatorade Cam 500ml",
      description: "Nước thể thao Gatorade vị cam 500ml, bổ sung điện giải nhanh",
      price: 20000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Gatorade",
      imageUrl: "https://placehold.co/300x300/FF6B35/FFFFFF?text=Gatorade+Cam",
      stock: 60
    },
    {
      name: "Gatorade Xanh Dương 500ml",
      description: "Nước thể thao Gatorade vị xanh dương 500ml, Cool Blue",
      price: 20000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Gatorade",
      imageUrl: "https://placehold.co/300x300/1E90FF/FFFFFF?text=Gatorade+Xanh",
      stock: 55
    },
    {
      name: "Powerade Xanh 500ml",
      description: "Nước thể thao Powerade vị xanh 500ml, Mountain Blast",
      price: 18000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Powerade",
      imageUrl: "https://placehold.co/300x300/00BFFF/FFFFFF?text=Powerade+Xanh",
      stock: 50
    },
    {
      name: "Powerade Đỏ 500ml",
      description: "Nước thể thao Powerade vị đỏ 500ml, Fruit Punch",
      price: 18000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Powerade",
      imageUrl: "https://placehold.co/300x300/DC143C/FFFFFF?text=Powerade+Do",
      stock: 48
    },
    {
      name: "Revive Chanh Muối 500ml",
      description: "Nước thể thao Revive vị chanh muối 500ml, giải khát cực đã",
      price: 12000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Revive",
      imageUrl: "https://placehold.co/300x300/FFD700/000000?text=Revive+Chanh+Muoi",
      stock: 90
    },
    {
      name: "Revive Chanh Dây 500ml",
      description: "Nước thể thao Revive vị chanh dây 500ml, chua ngọt hài hòa",
      price: 12000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Revive",
      imageUrl: "https://placehold.co/300x300/F0E68C/000000?text=Revive+Chanh+Day",
      stock: 85
    },
    {
      name: "Aquarius Vị Cam 500ml",
      description: "Nước thể thao Aquarius vị cam 500ml, isotonic Nhật Bản",
      price: 15000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Aquarius",
      imageUrl: "https://placehold.co/300x300/FFA500/FFFFFF?text=Aquarius+Cam",
      stock: 70
    },
    {
      name: "Pocari Sweat 500ml",
      description: "Nước thể thao Pocari Sweat 500ml, bổ sung ion tức thì",
      price: 18000,
      category: ProductCategory.SPORTS_DRINK,
      brand: "Pocari Sweat",
      imageUrl: "https://placehold.co/300x300/87CEEB/000000?text=Pocari+Sweat",
      stock: 65
    }
  ];

  console.log("[seed] Seeding sample products...");
  
  let createdCount = 0;
  let existingCount = 0;
  
  for (const product of sampleProducts) {
    const existingProduct = await prisma.product.findFirst({
      where: { name: product.name }
    });

    if (!existingProduct) {
      await prisma.product.create({
        data: product
      });
      createdCount++;
      console.log(`[seed] ✓ Created: ${product.name}`);
    } else {
      existingCount++;
    }
  }
  
  console.log(`[seed] Product seeding completed: ${createdCount} created, ${existingCount} already existed.`);
  console.log(`[seed] Total products in database: ${createdCount + existingCount}`);
}

async function main() {
  console.log("═══════════════════════════════════════════════════");
  console.log("       🌊 BEVERAGEHUB - DATABASE SEEDING 🌊        ");
  console.log("═══════════════════════════════════════════════════");
  console.log("");
  
  console.log("[seed] 👤 Seeding default admin account...");
  await ensureDefaultAdmin();
  console.log(`[seed] ✓ Admin email: ${DEFAULT_ADMIN.email}`);
  console.log(`[seed] ✓ Admin password: ${DEFAULT_ADMIN.password}`);
  console.log("[seed] ⚠️  Please change the password after first login!");
  console.log("");
  
  console.log("[seed] 🥤 Seeding products...");
  await seedProducts();
  console.log("");
  
  console.log("═══════════════════════════════════════════════════");
  console.log("            ✅ SEEDING COMPLETED!                  ");
  console.log("═══════════════════════════════════════════════════");
}

main()
  .catch((error) => {
    console.error("═══════════════════════════════════════════════════");
    console.error("              ❌ SEEDING FAILED!                   ");
    console.error("═══════════════════════════════════════════════════");
    console.error("[seed] Error details:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
