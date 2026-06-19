require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const Admin = require('./models/Admin');

const seedCatalog = async () => {
  try {
    await connectDB();

    console.log('🧹 Clearing existing Products and Admin categories/banners...');
    await Product.deleteMany({});
    
    // Find or create admin configuration document
    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({
        username: 'shopez_secure_admin',
        email: 'shopez_admin_secure@shopez.com',
        password: 'ShopEzSecureAdminPassword2026!',
        role: 'admin'
      });
    }

    // Reset categories and banners lists
    admin.categories = [];
    admin.banners = [];
    await admin.save();

    console.log('🌱 Seeding Admin Categories...');
    const categoriesList = [
      { name: 'Electronics', description: 'Cutting-edge gadgets and tech essentials' },
      { name: 'Fashion', description: 'Premium clothing and stylish accessories' },
      { name: 'Home & Living', description: 'Modern decor and household utility' },
      { name: 'Fitness', description: 'High-quality workout gear and activewear' },
      { name: 'Accessories', description: 'Premium leather goods, watches, and daily accessories' },
      { name: 'Toys', description: 'Fun, engaging, and programmable toys or retro collectibles' }
    ];

    for (const cat of categoriesList) {
      await admin.addCategory(cat.name, cat.description);
    }

    console.log('🌱 Seeding Promotional Homepage Banners...');
    const bannersList = [
      {
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80',
        title: 'Premium Audio Experience - Up to 15% OFF',
        link: '/?category=Electronics'
      },
      {
        imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&auto=format&fit=crop&q=80',
        title: 'Seasonal Fashion Sale - Revamp Your Style',
        link: '/?category=Fashion'
      }
    ];

    for (const ban of bannersList) {
      await admin.addBanner(ban.imageUrl, ban.title, ban.link);
    }

    console.log('🌱 Seeding Catalog Products...');
    const productsList = [
      {
        name: 'Quantum Sound Wireless Headphones',
        description: 'Experience ultra-pure acoustic clarity with advanced active noise cancellation (ANC), up to 40 hours of playback, and ergonomic memory-foam ear cushions.',
        price: 149.99,
        discount: 15,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80',
        stock: 45,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Incredible sound quality and very comfortable!', date: new Date() },
          { userId: new mongoose.Types.ObjectId(), rating: 4, comment: 'Great noise cancellation, but battery life is slightly lower than advertised.', date: new Date() }
        ]
      },
      {
        name: 'Alpha Active Smartwatch V2',
        description: 'Your ultimate fitness companion. Features real-time heart rate tracking, blood oxygen monitoring, multi-sport training feedback, GPS, and a beautiful always-on AMOLED dial.',
        price: 249.99,
        discount: 10,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        stock: 30,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Highly recommend! Tracks sleep perfectly and looks very premium.', date: new Date() }
        ]
      },
      {
        name: 'Minimalist Leather Backpack',
        description: 'Handcrafted from full-grain vegetable-tanned leather. Fits up to a 15-inch laptop, with hidden compartments for tech cords, passports, and utility folders.',
        price: 89.99,
        discount: 0,
        category: 'Fashion',
        image: 'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80',
        stock: 20,
        reviews: []
      },
      {
        name: 'Premium Stonewash Denim Jacket',
        description: 'Classic fit denim jacket made with organic cotton. Features dual chest pockets, durable button tabs, and a comfortable relaxed chest lining.',
        price: 79.99,
        discount: 20,
        category: 'Fashion',
        sizes: ['S', 'M', 'L', 'XL'],
        image: 'https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?w=600&auto=format&fit=crop&q=80',
        stock: 15,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 4, comment: 'Stunning wash, but fits slightly tight around the shoulders.', date: new Date() }
        ]
      },
      {
        name: 'Ceramic Pour-Over Coffee Set',
        description: 'Complete pour-over brewing kit. Includes a heat-resistant ceramic cone dripper, a 600ml glass server, and a sleek scoop. Perfect for coffee enthusiasts.',
        price: 34.99,
        discount: 0,
        category: 'Home & Living',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80',
        stock: 50,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Brewing coffee has never been this satisfying. Elegant design.', date: new Date() }
        ]
      },
      {
        name: 'Dimmable Ambient Table Lamp',
        description: 'Minimalist metallic desk lamp. Supports three-stage touch dimming, with warm-glow LED settings to create a cozy lighting atmosphere in bedrooms and workspaces.',
        price: 59.99,
        discount: 10,
        category: 'Home & Living',
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
        stock: 25,
        reviews: []
      },
      {
        name: 'Non-Slip Eco-Friendly Yoga Mat',
        description: 'Biodegradable TPE exercise mat offering dual-sided slip protection, thick joint padding (6mm), and a lightweight carry strap. Free from PVC and toxic chemicals.',
        price: 45.00,
        discount: 5,
        category: 'Fitness',
        image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80',
        stock: 60,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Amazing grip! Worth every penny.', date: new Date() }
        ]
      },
      {
        name: 'Double-Walled Steel Water Bottle',
        description: 'Insulated vacuum flask keeps water icy cold for 24 hours or steaming hot for 12. Leak-proof cap, wide mouth, and durable powder-coated exterior.',
        price: 28.99,
        discount: 0,
        category: 'Fitness',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
        stock: 100,
        reviews: []
      },
      {
        name: 'Titanium Chronograph Watch',
        description: 'Classic luxury design constructed with pure titanium, scratch-resistant sapphire crystal glass, precise quartz chronograph movements, and 50m water resistance.',
        price: 199.99,
        discount: 10,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&auto=format&fit=crop&q=80',
        stock: 25,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Extremely lightweight and looks gorgeous.', date: new Date() }
        ]
      },
      {
        name: 'Classic Slim-Fit Chino Pants',
        description: 'Perfect blend of comfort and style. Crafted with stretch cotton twill, these chinos offer a slim fit from hip to ankle, ideal for smart-casual wear.',
        price: 49.99,
        discount: 0,
        category: 'Fashion',
        sizes: ['30', '32', '34', '36'],
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80',
        stock: 35,
        reviews: []
      },
      {
        name: "Women's Classic Trench Coat",
        description: 'A timeless double-breasted trench coat crafted from a water-repellent cotton blend. Featuring a belted waist, adjustable cuff straps, and a signature check-pattern lining. Perfect for layering in any season.',
        price: 129.99,
        discount: 10,
        category: 'Fashion',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80',
        stock: 25,
        reviews: []
      },
      {
        name: 'Compact Wireless Mechanical Keyboard',
        description: 'Sleek 75% layout keyboard featuring hot-swappable tactile brown switches, customizable RGB backlighting, and triple-mode connectivity (Bluetooth/2.4Ghz/USB-C).',
        price: 119.99,
        discount: 5,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&auto=format&fit=crop&q=80',
        stock: 30,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Great typing experience, stabilizers are excellent.', date: new Date() }
        ]
      },
      {
        name: 'Retro Mini Arcade Game Console',
        description: 'Relive classic arcade games on a compact desktop cabinet. Comes preloaded with 200 retro-style 16-bit games, a 2.5-inch color display, and a functional joystick.',
        price: 79.99,
        discount: 20,
        category: 'Toys',
        image: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=600&auto=format&fit=crop&q=80',
        stock: 15,
        reviews: []
      },
      {
        name: 'Smart Programmable Robot Toy',
        description: 'Introduce kids to basic programming concepts. This interactive gesture-controlled robot features LED face grids, dance and obstacle avoidance modes, and simple drag-and-drop block coding.',
        price: 99.99,
        discount: 0,
        category: 'Toys',
        image: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?w=600&auto=format&fit=crop&q=80',
        stock: 20,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'My kids absolutely love coding its movements!', date: new Date() }
        ]
      },
      {
        name: 'Classic Aviator Sunglasses',
        description: 'Iconic design with polished metallic frames, UV400 protective polarized lenses, and soft silicone nose pads. Offers superb eye safety and timeless outdoor style.',
        price: 59.99,
        discount: 0,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
        stock: 30,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Classic fit and perfect UV protection.', date: new Date() }
        ]
      },
      {
        name: 'Floral Print Summer Midi Dress',
        description: 'Breezy and elegant midi dress with a sweetheart neckline, puff sleeves, and a flattering side slit. Made from sustainable lightweight viscose that drapes beautifully.',
        price: 69.99,
        discount: 15,
        category: 'Fashion',
        sizes: ['S', 'M', 'L'],
        image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
        stock: 35,
        reviews: []
      },
      {
        name: 'Strap-Mount Studio Condenser Microphone',
        description: 'Studio-grade USB microphone for professional streaming, podcasting, and voiceovers. Cardioid pick-up pattern, high-resolution 24-bit/192kHz audio output, and zero-latency monitoring jack.',
        price: 129.99,
        discount: 20,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1590608897129-79da98d15969?w=600&auto=format&fit=crop&q=80',
        stock: 15,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 4, comment: 'Very clean capture, plug-and-play works perfectly.', date: new Date() }
        ]
      },
      {
        name: 'Oversized Knit Cashmere Sweater',
        description: 'Luxuriously soft oversized knit sweater crafted from pure Mongolian cashmere. Features a mock neck, ribbed cuffs, and a cozy relaxed fit.',
        price: 89.99,
        discount: 10,
        category: 'Fashion',
        sizes: ['S', 'M', 'L', 'XL'],
        image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=80',
        stock: 20,
        reviews: []
      },
      {
        name: 'Educational Wooden Building Blocks Set',
        description: 'Nurture creativity in early childhood. Set of 50 solid wood building blocks in various geometric shapes, painted in safe, non-toxic water-based color dyes.',
        price: 24.99,
        discount: 0,
        category: 'Toys',
        image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80',
        stock: 45,
        reviews: [
          { userId: new mongoose.Types.ObjectId(), rating: 5, comment: 'Extremely durable, paint does not chip.', date: new Date() }
        ]
      }
    ];

    for (const prod of productsList) {
      const p = new Product(prod);
      await p.save();
    }

    console.log('🎉 Successfully seeded ShopEZ Catalog database!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding database failed:', error.message);
    process.exit(1);
  }
};

seedCatalog();
