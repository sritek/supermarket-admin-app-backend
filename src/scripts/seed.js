import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/database.js";
import AdminUser from "../models/AdminUser.js";
import Employee from "../models/Employee.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

dotenv.config();

// Categories data (matching customer app)
const categoriesData = [
  {
    name: "Fruits & Vegetables",
    slug: "fruits-vegetables",
    description: "Fresh fruits and vegetables",
  },
  {
    name: "Dairy & Eggs",
    slug: "dairy-eggs",
    description: "Milk, cheese, yogurt, and eggs",
  },
  {
    name: "Bakery",
    slug: "bakery",
    description: "Fresh bread and baked goods",
  },
  { name: "Beverages", slug: "beverages", description: "Drinks and juices" },
  { name: "Snacks", slug: "snacks", description: "Chips, cookies, and snacks" },
  {
    name: "Meat & Seafood",
    slug: "meat-seafood",
    description: "Fresh meat and seafood",
  },
  {
    name: "Frozen Foods",
    slug: "frozen-foods",
    description: "Frozen meals and ingredients",
  },
  {
    name: "Personal Care",
    slug: "personal-care",
    description: "Health and personal care products",
  },
];

// Products data (matching customer app, will be converted to admin model format)
const productsData = [
  // Fruits & Vegetables
  {
    name: "Fresh Tomatoes",
    category: "fruits-vegetables",
    price: 45,
    stock: 100,
    description: "Fresh red tomatoes, 1kg",
    images: [
      "https://images.unsplash.com/photo-1760562796048-099c8d914490?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 20,
  },
  {
    name: "Organic Bananas",
    category: "fruits-vegetables",
    price: 60,
    stock: 150,
    description: "Organic bananas, 1 dozen",
    images: [
      "https://plus.unsplash.com/premium_photo-1724250081102-cab0e5cb314c?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "dozen",
    lowStockThreshold: 30,
  },
  {
    name: "Carrots",
    category: "fruits-vegetables",
    price: 35,
    stock: 80,
    description: "Fresh carrots, 500g",
    images: [
      "https://plus.unsplash.com/premium_photo-1664277022334-de9ab23c0ee2?q=80&w=1694&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 15,
  },
  {
    name: "Potatoes",
    category: "fruits-vegetables",
    price: 40,
    stock: 120,
    description: "Fresh potatoes, 1kg",
    images: [
      "https://images.unsplash.com/photo-1623428453655-44feea11454b?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 20,
  },
  {
    name: "Onions",
    category: "fruits-vegetables",
    price: 30,
    stock: 100,
    description: "Fresh onions, 1kg",
    images: [
      "https://plus.unsplash.com/premium_photo-1723708958105-09e29205e551?q=80&w=1688&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 20,
  },
  {
    name: "Spinach",
    category: "fruits-vegetables",
    price: 25,
    stock: 50,
    description: "Fresh spinach, 250g",
    images: [
      "https://images.unsplash.com/photo-1547058606-7eb25508e7e0?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
  },
  {
    name: "Apples",
    category: "fruits-vegetables",
    price: 120,
    stock: 60,
    description: "Red apples, 1kg",
    images: [
      "https://images.unsplash.com/photo-1563209041-9790c0c08a45?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 15,
  },
  {
    name: "Oranges",
    category: "fruits-vegetables",
    price: 80,
    stock: 70,
    description: "Sweet oranges, 1kg",
    images: [
      "https://images.unsplash.com/photo-1622416501969-1dc091a23e54?q=80&w=1089&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 15,
  },

  // Dairy & Eggs
  {
    name: "Fresh Milk",
    category: "dairy-eggs",
    price: 60,
    stock: 200,
    description: "Full cream milk, 1L",
    images: [
      "https://images.unsplash.com/photo-1553301803-768cd4a59b9c?q=80&w=1576&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "liter",
    lowStockThreshold: 30,
    brand: "Farm Fresh",
  },
  {
    name: "Eggs",
    category: "dairy-eggs",
    price: 90,
    stock: 150,
    description: "Farm fresh eggs, 1 dozen",
    images: [
      "https://images.unsplash.com/photo-1665538941694-e1705e52d1b2?q=80&w=1037&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "dozen",
    lowStockThreshold: 25,
    brand: "Farm Fresh",
  },
  {
    name: "Butter",
    category: "dairy-eggs",
    price: 55,
    stock: 100,
    description: "Salted butter, 100g",
    images: [
      "https://images.unsplash.com/photo-1603596310923-dbb12732f9c7?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 20,
  },
  {
    name: "Yogurt",
    category: "dairy-eggs",
    price: 45,
    stock: 120,
    description: "Plain yogurt, 500g",
    images: [
      "https://images.unsplash.com/photo-1651383139136-a23aa33bc9ae?q=80&w=1037&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 20,
  },
  {
    name: "Cheese",
    category: "dairy-eggs",
    price: 180,
    stock: 80,
    description: "Cheddar cheese, 200g",
    images: [
      "https://images.unsplash.com/photo-1674526517938-a1efe1c47c67?q=80&w=1035&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 15,
  },
  {
    name: "Paneer",
    category: "dairy-eggs",
    price: 200,
    stock: 60,
    description: "Fresh paneer, 250g",
    images: [
      "https://images.unsplash.com/photo-1590912710024-6d51a6771abd?q=80&w=1035&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
  },

  // Bakery
  {
    name: "White Bread",
    category: "bakery",
    price: 35,
    stock: 100,
    description: "Fresh white bread, 400g",
    images: [
      "https://images.unsplash.com/photo-1600102186542-82cbd5e7bdb4?q=80&w=1925&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "loaf",
    lowStockThreshold: 20,
    brand: "Bakery Fresh",
  },
  {
    name: "Brown Bread",
    category: "bakery",
    price: 40,
    stock: 80,
    description: "Whole wheat bread, 400g",
    images: [
      "https://images.unsplash.com/photo-1620326971969-8ee98d9b6199?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "loaf",
    lowStockThreshold: 15,
    brand: "Bakery Fresh",
  },
  {
    name: "Croissants",
    category: "bakery",
    price: 120,
    stock: 50,
    description: "Buttery croissants, pack of 4",
    images: [
      "https://plus.unsplash.com/premium_photo-1661743823829-326b78143b30?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
    brand: "Bakery Fresh",
  },
  {
    name: "Cookies",
    category: "bakery",
    price: 60,
    stock: 90,
    description: "Chocolate chip cookies, 200g",
    images: [
      "https://images.unsplash.com/photo-1722239311715-90b2b89cfcbc?q=80&w=1742&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 15,
  },

  // Beverages
  {
    name: "Orange Juice",
    category: "beverages",
    price: 80,
    stock: 100,
    description: "Fresh orange juice, 1L",
    images: [
      "https://plus.unsplash.com/premium_photo-1675667390417-d9d23160f4a6?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "bottle",
    lowStockThreshold: 20,
    brand: "Fresh Squeezed",
  },
  {
    name: "Apple Juice",
    category: "beverages",
    price: 75,
    stock: 90,
    description: "Apple juice, 1L",
    images: [
      "https://images.unsplash.com/photo-1725732138690-b7bc317f560f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGFwcGxlJTIwanVpY2UlMjBwYWNrfGVufDB8fDB8fHww",
    ],
    unit: "bottle",
    lowStockThreshold: 18,
  },
  {
    name: "Mineral Water",
    category: "beverages",
    price: 20,
    stock: 200,
    description: "Packaged water, 1L",
    images: [
      "https://images.unsplash.com/photo-1655079343782-f0fc4704753e?q=80&w=977&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "bottle",
    lowStockThreshold: 30,
  },
  {
    name: "Coffee",
    category: "beverages",
    price: 250,
    stock: 60,
    description: "Ground coffee, 200g",
    images: [
      "https://images.unsplash.com/photo-1659693314597-e62f37adccf8?q=80&w=1064&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
    brand: "Coffee Masters",
  },
  {
    name: "Tea",
    category: "beverages",
    price: 120,
    stock: 80,
    description: "Premium tea, 250g",
    images: [
      "https://images.unsplash.com/photo-1597916375079-1201154a650c?q=80&w=1046&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 15,
  },

  // Snacks
  {
    name: "Potato Chips",
    category: "snacks",
    price: 20,
    stock: 150,
    description: "Crispy potato chips, 50g",
    images: [
      "https://images.unsplash.com/photo-1694101493160-10f1257fe9fd?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 25,
  },
  {
    name: "Biscuits",
    category: "snacks",
    price: 45,
    stock: 120,
    description: "Sweet biscuits, 200g",
    images: [
      "https://images.unsplash.com/photo-1641189614066-59860ff72f2f?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 20,
  },
  {
    name: "Nuts Mix",
    category: "snacks",
    price: 300,
    stock: 50,
    description: "Mixed nuts, 250g",
    images: [
      "https://images.unsplash.com/photo-1621926037410-5c727521e695?q=80&w=1674&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
  },
  {
    name: "Chocolate Bar",
    category: "snacks",
    price: 50,
    stock: 100,
    description: "Milk chocolate, 100g",
    images: [
      "https://images.unsplash.com/photo-1600231409360-e58ed635543a?q=80&w=1486&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "piece",
    lowStockThreshold: 15,
  },

  // Meat & Seafood
  {
    name: "Chicken Breast",
    category: "meat-seafood",
    price: 250,
    stock: 40,
    description: "Fresh chicken breast, 500g",
    images: [
      "https://images.unsplash.com/photo-1759493321741-883fbf9f433c?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 8,
    brand: "Premium Meats",
  },
  {
    name: "Fish Fillet",
    category: "meat-seafood",
    price: 300,
    stock: 30,
    description: "Fresh fish fillet, 500g",
    images: [
      "https://plus.unsplash.com/premium_photo-1757479571345-3c76958eed25?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 5,
    brand: "Ocean Fresh",
  },
  {
    name: "Mutton",
    category: "meat-seafood",
    price: 600,
    stock: 25,
    description: "Fresh mutton, 500g",
    images: [
      "https://images.unsplash.com/photo-1616803207131-c40ff5a22541?q=80&w=1049&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "kg",
    lowStockThreshold: 5,
    brand: "Premium Meats",
  },

  // Frozen Foods
  {
    name: "Frozen Peas",
    category: "frozen-foods",
    price: 80,
    stock: 60,
    description: "Frozen green peas, 500g",
    images: [
      "https://images.unsplash.com/photo-1657630399845-840be54ff826?q=80&w=1931&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 12,
  },
  {
    name: "Ice Cream",
    category: "frozen-foods",
    price: 150,
    stock: 50,
    description: "Vanilla ice cream, 500ml",
    images: [
      "https://images.unsplash.com/photo-1752962640187-cfd373f4f553?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "pack",
    lowStockThreshold: 10,
  },
  {
    name: "Frozen Pizza",
    category: "frozen-foods",
    price: 200,
    stock: 40,
    description: "Margherita pizza, 300g",
    images: [
      "https://images.unsplash.com/photo-1595378833483-c995dbe4d74f?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "piece",
    lowStockThreshold: 8,
  },

  // Personal Care
  {
    name: "Shampoo",
    category: "personal-care",
    price: 180,
    stock: 80,
    description: "Hair shampoo, 400ml",
    images: [
      "https://images.unsplash.com/photo-1737987129570-d4a798a8e87b?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "bottle",
    lowStockThreshold: 15,
  },
  {
    name: "Soap",
    category: "personal-care",
    price: 35,
    stock: 150,
    description: "Body soap, 125g",
    images: [
      "https://images.unsplash.com/photo-1730378616989-499041edc37a?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "piece",
    lowStockThreshold: 25,
  },
  {
    name: "Toothpaste",
    category: "personal-care",
    price: 90,
    stock: 100,
    description: "Fluoride toothpaste, 100g",
    images: [
      "https://images.unsplash.com/photo-1706520636650-024a369fbcdf?q=80&w=3087&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    ],
    unit: "tube",
    lowStockThreshold: 20,
  },
];

// Helper function to generate SKU from product name
const generateSKU = (name, index) => {
  const prefix = name
    .split(" ")
    .map((word) => word.substring(0, 3).toUpperCase())
    .join("-")
    .substring(0, 12);
  return `${prefix}-${String(index + 1).padStart(3, "0")}`;
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing admin data
    console.log("Clearing existing admin data...");
    await AdminUser.deleteMany({});
    await Employee.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    // Note: Customers (users) are stored in customer DB, not here

    // Create Admin User
    console.log("Creating admin user...");
    const admin = await AdminUser.create({
      email: "admin@supermarket.com",
      password: "admin123",
      name: "Admin User",
      role: "ADMIN",
      isActive: true,
    });

    // Create Inventory Managers
    console.log("Creating inventory managers...");
    const invManager1 = await AdminUser.create({
      email: "inventory1@supermarket.com",
      password: "inventory123",
      name: "Inventory Manager 1",
      role: "INVENTORY_MANAGER",
      isActive: true,
    });

    const invManager2 = await AdminUser.create({
      email: "inventory2@supermarket.com",
      password: "inventory123",
      name: "Inventory Manager 2",
      role: "INVENTORY_MANAGER",
      isActive: true,
    });

    // Create Employees
    console.log("Creating employees...");
    const employee1 = await Employee.create({
      employeeId: "EMP-0001",
      name: "Employee One",
      email: "employee1@supermarket.com",
      phone: "+1234567890",
      role: "EMPLOYEE",
      department: "Fulfillment",
      isActive: true,
      createdBy: admin._id,
    });

    const employee2 = await Employee.create({
      employeeId: "EMP-0002",
      name: "Employee Two",
      email: "employee2@supermarket.com",
      phone: "+1234567891",
      role: "EMPLOYEE",
      department: "Fulfillment",
      isActive: true,
      createdBy: admin._id,
    });

    const employee3 = await Employee.create({
      employeeId: "EMP-0003",
      name: "Employee Three",
      email: "employee3@supermarket.com",
      phone: "+1234567892",
      role: "EMPLOYEE",
      department: "Fulfillment",
      isActive: true,
      createdBy: admin._id,
    });

    // Create Categories (SOURCE OF TRUTH: Admin DB)
    console.log("Creating categories...");
    const categoryMap = {};
    for (const catData of categoriesData) {
      let category = await Category.findOne({ slug: catData.slug });
      if (!category) {
        category = await Category.create({
          name: catData.name,
          slug: catData.slug,
          description: catData.description,
          isActive: true,
        });
        console.log(`✅ Created category: ${catData.name}`);
      } else {
        // Update existing category if needed
        category.name = catData.name;
        category.description = catData.description;
        category.isActive = true;
        await category.save();
        console.log(`↻ Updated category: ${catData.name}`);
      }
      categoryMap[catData.slug] = category._id;
    }

    // Create Products (SOURCE OF TRUTH: Admin DB)
    // Customer app reads products from here (read-only)
    console.log("Creating products...");
    let productIndex = 0;
    for (const prodData of productsData) {
      const categoryId = categoryMap[prodData.category];
      if (!categoryId) {
        console.log(`⚠️  Category not found for ${prodData.name}`);
        continue;
      }

      // Check if product exists by name (in case customer app created it)
      let product = await Product.findOne({ name: prodData.name });
      const sku = generateSKU(prodData.name, productIndex);

      if (!product) {
        product = await Product.create({
          name: prodData.name,
          sku: sku,
          description: prodData.description,
          category: categoryId,
          price: prodData.price,
          stock: prodData.stock,
          lowStockThreshold: prodData.lowStockThreshold || 10,
          images: prodData.images || [],
          status: "ACTIVE",
          unit: prodData.unit || "piece",
          brand: prodData.brand || undefined,
        });
        console.log(`✅ Created product: ${prodData.name} (${sku})`);
      } else {
        // Update existing product
        product.sku = sku;
        product.description = prodData.description;
        product.category = categoryId;
        product.price = prodData.price;
        product.stock = prodData.stock;
        product.lowStockThreshold = prodData.lowStockThreshold || 10;
        product.images = prodData.images || [];
        product.status = "ACTIVE";
        product.unit = prodData.unit || "piece";
        if (prodData.brand) product.brand = prodData.brand;
        await product.save();
        console.log(`↻ Updated product: ${prodData.name} (${sku})`);
      }
      productIndex++;
    }

    // Note: Customers (users) are stored in customer DB (supermarket_customer)
    // Orders reference customers via customerId (User._id from customer DB)
    // Sample orders will be created after customers exist in customer DB
    console.log("ℹ️  Customers are stored in customer DB - skipping customer creation");
    console.log("ℹ️  Orders will reference customerId from customer DB");

    // Create sample Orders (if customers exist in customer DB)
    // Note: This requires customers to be seeded in customer DB first
    console.log("Creating sample orders (if customers exist)...");
    const products = await Product.find({ status: "ACTIVE" }).limit(20);
    
    // For demo purposes, create orders with placeholder customer IDs
    // In production, orders are created when customers place orders via customer app
    if (products.length > 0) {
      const statuses = [
        "PLACED",
        "PROCESSING",
        "PACKED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
      ];
      const paymentMethods = ["CASH", "CARD", "ONLINE"];
      const paymentStatuses = ["PENDING", "PAID"];

      // Create 10-20 sample orders with placeholder customer IDs
      // In real scenario, these would reference actual User._id from customer DB
      const orders = [];
      const existingOrderCount = await Order.countDocuments();
      
      for (let i = 0; i < 15; i++) {
        const itemCount = Math.floor(Math.random() * 5) + 1;
        const items = [];
        let subtotal = 0;

        for (let j = 0; j < itemCount; j++) {
          const product = products[Math.floor(Math.random() * products.length)];
          const quantity = Math.floor(Math.random() * 3) + 1;
          const price = product.price;
          const itemSubtotal = price * quantity;
          subtotal += itemSubtotal;

          items.push({
            product: product._id,
            name: product.name,
            quantity,
            price,
            subtotal: itemSubtotal,
          });
        }

        const tax = subtotal * 0.08;
        const shipping = subtotal > 50 ? 0 : 5.99;
        const total = subtotal + tax + shipping;

        const orderDate = new Date();
        orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 30));

        // Generate orderNumber manually (since insertMany doesn't trigger pre-save hooks)
        // Use orderDate timestamp + index to ensure uniqueness
        const orderNumber = `ORD-${orderDate.getTime()}-${String(existingOrderCount + i + 1).padStart(4, '0')}`;

        orders.push({
          orderNumber, // Required field - generated manually
          customer: new mongoose.Types.ObjectId(), // Placeholder - in production, use actual User._id from customer DB
          items,
          subtotal,
          tax: Math.round(tax * 100) / 100,
          shipping,
          total: Math.round(total * 100) / 100,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          paymentMethod:
            paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          paymentStatus:
            paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)],
          shippingAddress: {
            street: "Sample Street",
            city: "Sample City",
            state: "Sample State",
            zipCode: "12345",
            country: "USA",
          },
          assignedTo:
            i % 3 === 0
              ? employee1._id
              : i % 3 === 1
              ? employee2._id
              : employee3._id,
          createdAt: orderDate,
          updatedAt: orderDate,
        });
      }

      if (orders.length > 0) {
        await Order.insertMany(orders);
        console.log(`✅ Created ${orders.length} sample orders (with placeholder customer IDs)`);
        console.log(`   Note: In production, orders reference actual User._id from customer DB`);
      }
    }

    console.log("\n✅ Admin DB seed data created successfully!");
    console.log(`- 1 Admin user (admin@supermarket.com / admin123)`);
    console.log(`- 2 Inventory managers`);
    console.log(`- 3 Employees`);
    console.log(`- ${Object.keys(categoryMap).length} Categories (SOURCE OF TRUTH: Admin DB)`);
    console.log(`- ${productsData.length} Products (SOURCE OF TRUTH: Admin DB)`);
    console.log(`- Sample orders created`);
    console.log(`\n📋 Database Ownership:`);
    console.log(`   Admin DB (supermarket_admin): Products, Categories, Orders, Admin Users, Employees`);
    console.log(`   Customer DB (supermarket_customer): Users, Addresses, Carts`);
    console.log(`   Customer app reads products/categories from admin DB (read-only)\n`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
