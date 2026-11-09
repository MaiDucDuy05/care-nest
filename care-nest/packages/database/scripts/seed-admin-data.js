/**
 * seed-admin-data.js
 *
 * Populates realistic, rich test data specifically for the CareNest Web-Admin portal:
 * 1. Users (Admins, Buyers, Sellers, Caregivers, Doctors) with various statuses
 * 2. Sellers with KYC submissions (IN_REVIEW, APPROVED, REJECTED) & KYC Documents
 * 3. Products awaiting review (PENDING_REVIEW), plus DRAFT and REJECTED products
 * 4. Orders across all lifecycle statuses (CREATED, CONFIRMED, PACKING, SHIPPED, DELIVERED, CANCELLED)
 *    along with Order Items, Payments (VNPAY, MOMO, COD, BANK_TRANSFER), and Shipments
 * 5. Shipments with realistic Vietnamese carriers (GHN, GHTK, ViettelPost) and tracking codes
 * 6. Subscriptions across plans (BASIC, PRO, ENTERPRISE) and statuses (ACTIVE, TRIALING, PAST_DUE, CANCELLED)
 * 7. Today & Recent Alerts (SOS, FALL, GEOFENCE_EXIT, LOW_BATTERY, HIGH_HEART_RATE, LOW_SPO2)
 * 8. Audit Logs (Logins, KYC reviews, Product approvals, Order status updates, Config changes)
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const PASSWORDS = {
  DEFAULT: '$2b$10$v1b/2mRDSXIHyFYyRFPFVO6YGuE6K5wu521G/ct92b6wx.KBnp5zW', // Admin@123456
  SIMPLE: '$2b$10$TyQ7QMGTH9.q4b9oHF7Ya.uhzmDs3qhQDVKj8ZAiOuDqpd19R9CcG', // 123456
};

async function main() {
  console.log('🚀 Starting Admin Portal Data Seeder...');

  // ---------------------------------------------------------------------------
  // 1. Categories (Ensure base categories exist)
  // ---------------------------------------------------------------------------
  console.log('📂 1/8 Ensuring Categories...');
  const catDefs = [
    { name: 'Đồng Hồ Y Tế Định Vị', slug: 'dong-ho-y-te-dinh-vi' },
    { name: 'Máy Đo Huyết Áp & Tim Mạch', slug: 'may-do-huyet-ap-tim-mach' },
    { name: 'Máy Đo Đường Huyết & SpO2', slug: 'may-do-duong-huyet-spo2' },
    { name: 'Thiết Bị Cảnh Báo & Cảm Biến Té Ngã', slug: 'thiet-bi-canh-bao-te-nga' },
    { name: 'Dụng Cụ Hỗ Trợ Vận Động Người Cao Tuổi', slug: 'dung-cu-ho-tro-van-dong' },
  ];

  const categories = [];
  for (const c of catDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { name: c.name, slug: c.slug },
    });
    categories.push(cat);
  }

  // ---------------------------------------------------------------------------
  // 2. Users (Admins, Sellers, Buyers, Caregivers)
  // ---------------------------------------------------------------------------
  console.log('👤 2/8 Seeding Users for Admin Portal...');
  const userSeeds = [
    // Admins
    { email: 'admin.super@carenest.vn', fullName: 'Nguyễn Văn An (Super Admin)', phone: '0901111222', role: 'ADMIN', status: 'ACTIVE' },
    { email: 'admin.risk@carenest.vn', fullName: 'Trần Thị Mai (Risk & KYC Admin)', phone: '0902222333', role: 'ADMIN', status: 'ACTIVE' },
    { email: 'admin.support@carenest.vn', fullName: 'Lê Hoàng Nam (Support Admin)', phone: '0903333444', role: 'ADMIN', status: 'ACTIVE' },

    // Sellers
    { email: 'seller.ankhang@carenest.vn', fullName: 'Thiết Bị Y Tế An Khang Corp', phone: '0912111333', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.medtech@carenest.vn', fullName: 'MedTech Vietnam Official', phone: '0912222444', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.tamduc@carenest.vn', fullName: 'Y Tế Gia Đình Tâm Đức', phone: '0912333555', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.vinamedic@carenest.vn', fullName: 'VinaMedic Healthcare Co.', phone: '0912444666', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.hongphat@carenest.vn', fullName: 'Công Ty Dược & Y Tế Hồng Phát', phone: '0912555777', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.phuocan@carenest.vn', fullName: 'Dược Phẩm & Thiết Bị Phước An', phone: '0912666888', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.vietcare@carenest.vn', fullName: 'VietCare Smart Devices', phone: '0912777999', role: 'SELLER', status: 'ACTIVE' },
    { email: 'seller.suspend@carenest.vn', fullName: 'Cửa Hàng Y Tế Toàn Thắng (Vi phạm)', phone: '0912888000', role: 'SELLER', status: 'SUSPENDED' },

    // Buyers
    { email: 'buyer.hoang@gmail.com', fullName: 'Hoàng Minh Tuấn', phone: '0981112233', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.thanh@gmail.com', fullName: 'Phạm Thị Phương Thanh', phone: '0982223344', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.quang@gmail.com', fullName: 'Đỗ Quang Dũng', phone: '0983334455', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.lan@gmail.com', fullName: 'Ngô Ngọc Lan', phone: '0984445566', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.binh@gmail.com', fullName: 'Vũ Thanh Bình', phone: '0985556677', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.thu@gmail.com', fullName: 'Đặng Hoài Thu', phone: '0986667788', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.khoa@gmail.com', fullName: 'Lý Đăng Khoa', phone: '0987778899', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.ngoc@gmail.com', fullName: 'Bùi Kim Ngọc', phone: '0988889900', role: 'BUYER', status: 'ACTIVE' },
    { email: 'buyer.pending@gmail.com', fullName: 'Trần Văn Chưa Xác Minh', phone: '0989990011', role: 'BUYER', status: 'PENDING_VERIFICATION' },

    // Caregivers & Family
    { email: 'caregiver.hien@gmail.com', fullName: 'Vũ Thu Hiền (Điều Dưỡng Viên)', phone: '0971112233', role: 'CAREGIVER', status: 'ACTIVE' },
    { email: 'caregiver.long@gmail.com', fullName: 'Trần Đức Long (Chăm Sóc Gia Đình)', phone: '0972223344', role: 'CAREGIVER', status: 'ACTIVE' },
    { email: 'doctor.hung@carenest.vn', fullName: 'Bác Sĩ Nguyễn Tiến Hùng (Cố Vấn)', phone: '0973334455', role: 'CAREGIVER', status: 'ACTIVE' },
  ];

  const userMap = new Map();
  for (const u of userSeeds) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { status: u.status, role: u.role, fullName: u.fullName },
      create: {
        email: u.email,
        fullName: u.fullName,
        phone: u.phone,
        passwordHash: PASSWORDS.DEFAULT,
        role: u.role,
        status: u.status,
        pdpaConsent: true,
        pdpaConsentedAt: new Date(),
      },
    });
    userMap.set(u.email, user);
  }

  // Also fetch default admin and buyers if exist
  const mainAdmin = (await prisma.user.findFirst({ where: { role: 'ADMIN' } })) || userMap.get('admin.super@carenest.vn');
  const mainBuyer = (await prisma.user.findFirst({ where: { role: 'BUYER' } })) || userMap.get('buyer.hoang@gmail.com');

  // ---------------------------------------------------------------------------
  // 3. Sellers & Seller KYC Submissions (Crucial for /kyc page)
  // ---------------------------------------------------------------------------
  console.log('🪪 3/8 Seeding Sellers & KYC Dossiers for /kyc ...');
  const sellerDefs = [
    // PENDING KYC (IN_REVIEW) -> Shows up on Admin KYC Pending Queue!
    {
      userEmail: 'seller.ankhang@carenest.vn',
      storeName: 'Thiết Bị Y Tế An Khang Corp',
      storeSlug: 'thiet-bi-y-te-an-khang',
      taxId: '0108990001',
      bankName: 'Techcombank',
      bankAccount: '19034567890011',
      bankAccountName: 'CONG TY CP Y TE AN KHANG',
      status: 'PENDING_REVIEW',
      kycStatus: 'IN_REVIEW',
      kycType: 'BUSINESS_LICENSE',
      docs: [
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800' },
        { type: 'TAX_ID', url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800' },
        { type: 'BANK_ACCOUNT', url: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800' },
      ],
    },
    {
      userEmail: 'seller.tamduc@carenest.vn',
      storeName: 'Y Tế Gia Đình Tâm Đức',
      storeSlug: 'y-te-gia-dinh-tam-duc',
      taxId: '0316789002',
      bankName: 'Vietcombank',
      bankAccount: '0071001234567',
      bankAccountName: 'HO KINH DOANH TAM DUC',
      status: 'PENDING_REVIEW',
      kycStatus: 'IN_REVIEW',
      kycType: 'ID_CARD',
      docs: [
        { type: 'ID_CARD', url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800' },
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800' },
      ],
    },
    {
      userEmail: 'seller.vinamedic@carenest.vn',
      storeName: 'VinaMedic Healthcare Co.',
      storeSlug: 'vinamedic-healthcare',
      taxId: '0109876003',
      bankName: 'MBBank',
      bankAccount: '08889998888',
      bankAccountName: 'CTY TNHH VINAMEDIC VIET NAM',
      status: 'PENDING_REVIEW',
      kycStatus: 'IN_REVIEW',
      kycType: 'BUSINESS_LICENSE',
      docs: [
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800' },
        { type: 'BANK_ACCOUNT', url: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800' },
      ],
    },
    {
      userEmail: 'seller.vietcare@carenest.vn',
      storeName: 'VietCare Smart Devices',
      storeSlug: 'vietcare-smart-devices',
      taxId: '0317890004',
      bankName: 'ACB',
      bankAccount: '2468101214',
      bankAccountName: 'VIETCARE SMART DEVICES JSC',
      status: 'PENDING_REVIEW',
      kycStatus: 'IN_REVIEW',
      kycType: 'BUSINESS_LICENSE',
      docs: [
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800' },
        { type: 'TAX_ID', url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800' },
      ],
    },
    {
      userEmail: 'seller.hongphat@carenest.vn',
      storeName: 'Công Ty Dược & Y Tế Hồng Phát',
      storeSlug: 'duoc-y-te-hong-phat',
      taxId: '0106543005',
      bankName: 'VietinBank',
      bankAccount: '10188997766',
      bankAccountName: 'DUOC VAT TU Y TE HONG PHAT',
      status: 'ACTIVE',
      kycStatus: 'APPROVED',
      kycType: 'BUSINESS_LICENSE',
      docs: [
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800', status: 'APPROVED' },
      ],
    },
    {
      userEmail: 'seller.phuocan@carenest.vn',
      storeName: 'Dược Phẩm & Thiết Bị Phước An',
      storeSlug: 'duoc-pham-phuoc-an',
      taxId: '0105432006',
      bankName: 'Sacombank',
      bankAccount: '020088991122',
      bankAccountName: 'HO KINH DOANH PHUOC AN',
      status: 'PENDING_REVIEW',
      kycStatus: 'REJECTED',
      kycType: 'BUSINESS_LICENSE',
      docs: [
        { type: 'BUSINESS_LICENSE', url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800', status: 'REJECTED', rejectionReason: 'Giấy phép kinh doanh bị mờ, hết hiệu lực' },
      ],
    },
  ];

  const sellerMap = new Map();
  for (const s of sellerDefs) {
    const user = userMap.get(s.userEmail);
    if (!user) continue;

    let seller = await prisma.seller.findFirst({
      where: { OR: [{ userId: user.id }, { storeSlug: s.storeSlug }] },
    });

    if (seller) {
      seller = await prisma.seller.update({
        where: { id: seller.id },
        data: {
          status: s.status,
          kycStatus: s.kycStatus,
          taxId: s.taxId,
          bankName: s.bankName,
          bankAccount: s.bankAccount,
          bankAccountName: s.bankAccountName,
        },
      });
    } else {
      seller = await prisma.seller.create({
        data: {
          userId: user.id,
          storeName: s.storeName,
          storeSlug: s.storeSlug,
          status: s.status,
          kycStatus: s.kycStatus,
          taxId: s.taxId,
          bankName: s.bankName,
          bankAccount: s.bankAccount,
          bankAccountName: s.bankAccountName,
        },
      });
    }

    sellerMap.set(s.storeSlug, seller);

    // Create KYC documents
    if (Array.isArray(s.docs)) {
      await prisma.sellerKycDocument.deleteMany({ where: { sellerId: seller.id } });
      for (const doc of s.docs) {
        await prisma.sellerKycDocument.create({
          data: {
            sellerId: seller.id,
            type: doc.type,
            fileUrl: doc.url,
            status: doc.status || s.kycStatus,
            rejectionReason: doc.rejectionReason,
            createdAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 5)),
          },
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Products Awaiting Review (PENDING_REVIEW) for /products page
  // ---------------------------------------------------------------------------
  console.log('📦 4/8 Seeding Products (PENDING_REVIEW, ACTIVE, REJECTED)...');
  const sampleSeller = sellerMap.get('thiet-bi-y-te-an-khang') || (await prisma.seller.findFirst());
  const medtechSeller = sellerMap.get('medtech-vietnam') || sampleSeller;
  const cat0 = categories[0]?.id || (await prisma.category.findFirst())?.id;
  const cat1 = categories[1]?.id || cat0;
  const cat2 = categories[2]?.id || cat0;
  const cat3 = categories[3]?.id || cat0;

  const productSeeds = [
    // PENDING_REVIEW (Admin needs to approve or reject)
    {
      name: 'Đồng Hồ SOS Cao Cấp CareNest Pro 4G GPS 2026',
      slug: 'dong-ho-sos-carenest-pro-4g-2026',
      sellerId: sampleSeller.id,
      categoryId: cat0,
      basePrice: 1850000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-PRO-4G-2026',
      isMedical: true,
      isIotDevice: true,
      description: 'Phiên bản đồng hồ thông minh 4G cao cấp hỗ trợ cảnh báo khẩn cấp SOS một chạm, đo huyết áp, SpO2 và định vị chuẩn xác.',
    },
    {
      name: 'Máy Đo Huyết Áp Bắp Tay Tự Động Yuwell YE680B (Bluetooth)',
      slug: 'may-do-huyet-ap-bap-tay-yuwell-ye680b',
      sellerId: sampleSeller.id,
      categoryId: cat1,
      basePrice: 890000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-YUW-YE680B',
      isMedical: true,
      isIotDevice: false,
      description: 'Máy đo huyết áp điện tử bắp tay màn hình LCD lớn có giọng nói tiếng Việt, tự động đồng bộ kết quả lên ứng dụng CareNest.',
    },
    {
      name: 'Cảm Biến Cảnh Báo Té Ngã & Cảm Biến Hiện Diện CareRadar mmWave',
      slug: 'cam-bien-te-nga-careradar-mmwave',
      sellerId: medtechSeller.id,
      categoryId: cat3,
      basePrice: 2450000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-RADAR-FALL-01',
      isMedical: true,
      isIotDevice: true,
      description: 'Cảm biến radar vi sóng mmWave gắn trần hoặc tường, phát hiện người già trượt ngã trong nhà tắm/phòng ngủ không cần đeo vòng.',
    },
    {
      name: 'Máy Đo Đường Huyết Không Xâm Lấn BioCheck AI Wave',
      slug: 'may-do-duong-huyet-biocheck-ai',
      sellerId: sampleSeller.id,
      categoryId: cat2,
      basePrice: 1550000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-BIO-GLUCO-AI',
      isMedical: true,
      isIotDevice: false,
      description: 'Hỗ trợ theo dõi chỉ số đường huyết định kỳ nhanh chóng, kết nối Bluetooth thông minh.',
    },
    {
      name: 'Vòng Đeo Tay Đo Nồng Độ Oxy Trong Máu SpO2 CareRing Gen 3',
      slug: 'vong-deo-tay-spo2-carering-gen3',
      sellerId: medtechSeller.id,
      categoryId: cat0,
      basePrice: 1290000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-RING-SPO2-G3',
      isMedical: true,
      isIotDevice: true,
      description: 'Nhẫn thông minh theo dõi giấc ngủ, ngưng thở khi ngủ và nồng độ SpO2 liên tục 24/7.',
    },
    {
      name: 'Nút Bấm Khẩn Cấp Cố Định Gắn Tường CareNest Wall SOS',
      slug: 'nut-bam-khan-cap-wall-sos',
      sellerId: sampleSeller.id,
      categoryId: cat3,
      basePrice: 450000,
      status: 'PENDING_REVIEW',
      sku: 'SKU-SOS-WALL-01',
      isMedical: false,
      isIotDevice: true,
      description: 'Nút bấm khẩn cấp chống nước chuẩn IP67 gắn trong nhà tắm hoặc đầu giường người lớn tuổi.',
    },

    // REJECTED
    {
      name: 'Thuốc Thảo Dược Hỗ Trợ Trị Tiểu Đường (Chưa có giấy phép)',
      slug: 'thao-duoc-tieu-duong-chua-cap-phep',
      sellerId: sampleSeller.id,
      categoryId: cat2,
      basePrice: 290000,
      status: 'REJECTED',
      sku: 'SKU-HERBAL-DIAB-X',
      isMedical: false,
      isIotDevice: false,
      description: 'Sản phẩm vi phạm quy định sàn: Chưa có giấy phép lưu hành của Bộ Y Tế.',
    },

    // DRAFT
    {
      name: 'Cân Sức Khỏe Phân Tích Chỉ Số Cơ Thể BodyScan Smart',
      slug: 'can-suc-khoe-bodyscan-smart',
      sellerId: medtechSeller.id,
      categoryId: cat1,
      basePrice: 650000,
      status: 'DRAFT',
      sku: 'SKU-SCALE-BODY-01',
      isMedical: false,
      isIotDevice: false,
      description: 'Đang soạn thảo thông tin kỹ thuật và chính sách bảo hành.',
    },
  ];

  const createdProducts = [];
  for (const p of productSeeds) {
    const prod = await prisma.product.upsert({
      where: { sellerId_slug: { sellerId: p.sellerId, slug: p.slug } },
      update: { status: p.status, basePrice: p.basePrice, description: p.description },
      create: {
        name: p.name,
        slug: p.slug,
        sellerId: p.sellerId,
        categoryId: p.categoryId,
        basePrice: p.basePrice,
        status: p.status,
        sku: p.sku,
        isMedical: p.isMedical,
        isIotDevice: p.isIotDevice,
        description: p.description,
      },
    });
    createdProducts.push(prod);
  }

  // ---------------------------------------------------------------------------
  // 5. Orders, Payments & Shipments (Crucial for /orders and /shipping pages)
  // ---------------------------------------------------------------------------
  console.log('🛍️ 5/8 Seeding Orders, Payments & Shipments for /orders & /shipping...');
  const buyersList = Array.from(userMap.values()).filter((u) => u.role === 'BUYER');
  const targetProduct = createdProducts[0] || (await prisma.product.findFirst());

  const orderStatuses = ['CREATED', 'CONFIRMED', 'PACKING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED'];
  const paymentMethods = ['VNPAY', 'MOMO', 'COD', 'BANK_TRANSFER'];
  const carriers = ['GHN', 'GHTK', 'VTP', 'JT'];

  const addresses = [
    { name: 'Nguyễn Văn Hùng', phone: '0981234567', line1: 'Số 45 Tràng Tiền', ward: 'Tràng Tiền', district: 'Hoàn Kiếm', province: 'Hà Nội', country: 'VN' },
    { name: 'Trần Thị Bích', phone: '0978901234', line1: '128 Nguyễn Đình Chiểu', ward: 'Đa Kao', district: 'Quận 1', province: 'TP. Hồ Chí Minh', country: 'VN' },
    { name: 'Lê Hoàng Nam', phone: '0912345678', line1: '25 Lê Duẩn', ward: 'Hải Châu 1', district: 'Hải Châu', province: 'Đà Nẵng', country: 'VN' },
    { name: 'Phạm Đức Anh', phone: '0934567890', line1: '68 Lạch Tray', ward: 'Lạch Tray', district: 'Ngô Quyền', province: 'Hải Phòng', country: 'VN' },
    { name: 'Vũ Ngọc Lan', phone: '0945678901', line1: '12 Đại lộ Hòa Bình', ward: 'Tân An', district: 'Ninh Kiều', province: 'Cần Thơ', country: 'VN' },
  ];

  for (let i = 1; i <= 25; i++) {
    const orderNumber = `CN-20261108-${String(i).padStart(4, '0')}`;
    const buyer = buyersList[i % buyersList.length] || mainBuyer;
    const seller = i % 2 === 0 ? sampleSeller : medtechSeller;
    const st = orderStatuses[i % orderStatuses.length];
    const addr = addresses[i % addresses.length];
    const unitPrice = Number(targetProduct.basePrice || 1500000);
    const qty = (i % 3) + 1;
    const subtotal = unitPrice * qty;
    const shippingFee = 35000;
    const total = subtotal + shippingFee;

    // Distribute order dates across the last 14 days and today
    const daysAgo = i <= 6 ? 0 : Math.floor(i / 2); // First 6 orders are created TODAY!
    const createdAt = new Date(Date.now() - daysAgo * 86400000 - (i * 3600000));

    const existingOrder = await prisma.order.findUnique({ where: { orderNumber } });
    if (!existingOrder) {
      const order = await prisma.order.create({
        data: {
          orderNumber,
          buyerId: buyer.id,
          sellerId: seller.id,
          status: st,
          subtotal,
          shippingFee,
          total,
          shippingAddress: addr,
          note: i % 4 === 0 ? 'Giao hàng giờ hành chính, gọi trước khi giao' : null,
          createdAt,
          items: {
            create: [
              {
                productId: targetProduct.id,
                productName: targetProduct.name,
                unitPrice,
                quantity: qty,
                lineTotal: subtotal,
              },
            ],
          },
        },
      });

      // Create Payment
      const payMethod = paymentMethods[i % paymentMethods.length];
      const isPaid = ['CONFIRMED', 'PACKING', 'SHIPPED', 'DELIVERED'].includes(st);
      await prisma.payment.create({
        data: {
          orderId: order.id,
          userId: buyer.id,
          method: payMethod,
          status: isPaid ? 'PAID' : st === 'CANCELLED' ? 'FAILED' : 'PENDING',
          amount: total,
          transactionRef: `TXN-${order.orderNumber}-${payMethod}`,
          paidAt: isPaid ? new Date(createdAt.getTime() + 15 * 60000) : null,
          createdAt,
        },
      });

      // Create Shipment if order is PACKING, SHIPPED, or DELIVERED
      if (['PACKING', 'SHIPPED', 'DELIVERED', 'RETURNED'].includes(st)) {
        const carrier = carriers[i % carriers.length];
        const shipmentStatus =
          st === 'DELIVERED'
            ? 'DELIVERED'
            : st === 'SHIPPED'
            ? 'IN_TRANSIT'
            : st === 'RETURNED'
            ? 'RETURNED'
            : 'PENDING_PICKUP';

        await prisma.shipment.create({
          data: {
            orderId: order.id,
            sellerId: seller.id,
            carrier,
            trackingCode: `${carrier}-${Date.now().toString().slice(-6)}${i.toString().padStart(3, '0')}`,
            status: shipmentStatus,
            shippingFee,
            weight: 650,
            estimatedAt: new Date(createdAt.getTime() + 3 * 86400000),
            pickedUpAt: ['IN_TRANSIT', 'DELIVERED'].includes(shipmentStatus) ? new Date(createdAt.getTime() + 86400000) : null,
            deliveredAt: shipmentStatus === 'DELIVERED' ? new Date(createdAt.getTime() + 2 * 86400000) : null,
            createdAt,
          },
        });
      }

      // Add Review if delivered
      if (st === 'DELIVERED' && i % 2 === 0) {
        await prisma.review.create({
          data: {
            orderId: order.id,
            sellerId: seller.id,
            buyerId: buyer.id,
            rating: (i % 2 === 0) ? 5 : 4,
            comment: 'Thiết bị dùng rất tốt, thông báo nhạy, ba mẹ tôi sử dụng rất an tâm!',
            createdAt: new Date(createdAt.getTime() + 3 * 86400000),
          },
        }).catch(() => {});
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Subscriptions (Crucial for /subscriptions page)
  // ---------------------------------------------------------------------------
  console.log('💳 6/8 Seeding Subscriptions for /subscriptions...');
  const subPlans = ['BASIC', 'PRO', 'ENTERPRISE'];
  const subStatuses = ['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELLED'];

  for (let i = 0; i < 12; i++) {
    const buyer = buyersList[i % buyersList.length] || mainBuyer;
    const plan = subPlans[i % subPlans.length];
    const status = subStatuses[i % subStatuses.length];
    const startedAt = new Date(Date.now() - (i + 1) * 15 * 86400000);
    const endAt = new Date(startedAt.getTime() + 30 * 86400000);

    await prisma.subscription.create({
      data: {
        userId: buyer.id,
        sellerId: sampleSeller.id,
        plan,
        status,
        startedAt,
        currentPeriodEnd: endAt,
        cancelledAt: status === 'CANCELLED' ? new Date(endAt.getTime() - 5 * 86400000) : null,
      },
    }).catch(() => {});
  }

  // ---------------------------------------------------------------------------
  // 7. Today & Recent Alerts (Crucial for /alerts page and Dashboard KPI)
  // ---------------------------------------------------------------------------
  console.log('🚨 7/8 Seeding Recent & Today Alerts for /alerts...');
  const alertTypes = ['SOS', 'FALL', 'GEOFENCE_EXIT', 'LOW_BATTERY', 'HIGH_HEART_RATE', 'LOW_SPO2'];
  const alertDevices = await prisma.device.findMany({ take: 3 });

  if (alertDevices.length > 0) {
    for (let i = 0; i < 15; i++) {
      const dev = alertDevices[i % alertDevices.length];
      const type = alertTypes[i % alertTypes.length];
      const severity = ['SOS', 'FALL'].includes(type) ? 'CRITICAL' : ['HIGH_HEART_RATE', 'LOW_SPO2'].includes(type) ? 'HIGH' : 'MEDIUM';
      const status = i < 5 ? 'OPEN' : i < 10 ? 'ACKNOWLEDGED' : 'RESOLVED';
      
      // Make 6 alerts occurred TODAY!
      const hoursAgo = i < 6 ? i * 2 : 24 + i * 5;
      const occurredAt = new Date(Date.now() - hoursAgo * 3600000);

      await prisma.alert.create({
        data: {
          deviceId: dev.id,
          subjectId: dev.userId || mainBuyer.id,
          type,
          severity,
          status,
          occurredAt,
          receivedAt: occurredAt,
          payload: {
            reason: type === 'GEOFENCE_EXIT' ? 'Người thân rời khỏi vùng an toàn' : type === 'SOS' ? 'Nút khẩn cấp SOS được kích hoạt' : 'Cảnh báo tự động',
            currentLat: 21.038 + (i * 0.005),
            currentLon: 105.82 + (i * 0.005),
          },
          notes: status !== 'OPEN' ? 'Đã liên hệ người nhà xác nhận an toàn' : null,
          acknowledgedAt: status !== 'OPEN' ? new Date(occurredAt.getTime() + 10 * 60000) : null,
          resolvedAt: status === 'RESOLVED' ? new Date(occurredAt.getTime() + 45 * 60000) : null,
        },
      }).catch(() => {});
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Audit Logs (Crucial for Dashboard Activity Feed & /audit page)
  // ---------------------------------------------------------------------------
  console.log('📋 8/8 Seeding Audit Logs for /audit & Dashboard...');
  const auditEntries = [
    {
      actor: userMap.get('admin.super@carenest.vn') || mainAdmin,
      action: 'LOGIN',
      actorType: 'ADMIN',
      entityType: 'User',
      ip: '113.190.234.12',
      occurredAt: new Date(Date.now() - 10 * 60000), // 10 mins ago
      after: { method: 'EMAIL_PASSWORD', result: 'SUCCESS' },
    },
    {
      actor: userMap.get('admin.risk@carenest.vn') || mainAdmin,
      action: 'UPDATE',
      actorType: 'ADMIN',
      entityType: 'Seller',
      ip: '113.190.234.15',
      occurredAt: new Date(Date.now() - 45 * 60000), // 45 mins ago
      after: { kycStatus: 'APPROVED', sellerName: 'MedTech Vietnam Official', reason: 'Giấy phép kinh doanh hợp lệ' },
    },
    {
      actor: userMap.get('admin.super@carenest.vn') || mainAdmin,
      action: 'UPDATE',
      actorType: 'ADMIN',
      entityType: 'Product',
      ip: '113.190.234.12',
      occurredAt: new Date(Date.now() - 2 * 3600000), // 2 hrs ago
      after: { status: 'ACTIVE', productName: 'Đồng Hồ SOS Cao Cấp CareNest Pro 4G' },
    },
    {
      actor: userMap.get('seller.ankhang@carenest.vn'),
      action: 'CREATE',
      actorType: 'SELLER',
      entityType: 'Product',
      ip: '14.232.188.45',
      occurredAt: new Date(Date.now() - 4 * 3600000),
      after: { productName: 'Máy Đo Huyết Áp Bắp Tay Yuwell YE680B', status: 'PENDING_REVIEW' },
    },
    {
      actor: userMap.get('admin.risk@carenest.vn') || mainAdmin,
      action: 'UPDATE',
      actorType: 'ADMIN',
      entityType: 'Seller',
      ip: '113.190.234.15',
      occurredAt: new Date(Date.now() - 6 * 3600000),
      after: { kycStatus: 'REJECTED', sellerName: 'Dược Phẩm & Thiết Bị Phước An', reason: 'Giấy phép kinh doanh hết hạn' },
    },
    {
      actor: userMap.get('buyer.hoang@gmail.com'),
      action: 'CREATE',
      actorType: 'USER',
      entityType: 'Order',
      ip: '171.244.15.89',
      occurredAt: new Date(Date.now() - 8 * 3600000),
      after: { orderNumber: 'CN-20261108-0001', totalVnd: 1885000, paymentMethod: 'VNPAY' },
    },
    {
      actor: userMap.get('admin.super@carenest.vn') || mainAdmin,
      action: 'UPDATE',
      actorType: 'ADMIN',
      entityType: 'User',
      ip: '113.190.234.12',
      occurredAt: new Date(Date.now() - 24 * 3600000),
      after: { userId: userMap.get('seller.suspend@carenest.vn')?.id, status: 'SUSPENDED', reason: 'Bán hàng giả, vi phạm điều khoản' },
    },
    {
      actor: userMap.get('admin.support@carenest.vn') || mainAdmin,
      action: 'EXPORT',
      actorType: 'ADMIN',
      entityType: 'Order',
      ip: '113.190.234.20',
      occurredAt: new Date(Date.now() - 2 * 86400000),
      after: { format: 'EXCEL', recordsCount: 150, scope: 'NOVEMBER_ORDERS' },
    },
  ];

  for (const aud of auditEntries) {
    await prisma.auditLog.create({
      data: {
        actorId: aud.actor?.id || null,
        actorType: aud.actorType,
        action: aud.action,
        entityType: aud.entityType,
        entityId: aud.actor?.id || null,
        ip: aud.ip,
        after: aud.after,
        occurredAt: aud.occurredAt,
      },
    }).catch(() => {});
  }

  console.log('✅ Admin portal data seeded successfully!');
}

main()
  .catch((err) => {
    console.error('❌ Seeder failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
