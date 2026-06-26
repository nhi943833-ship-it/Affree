// Generator cho lib/i18n-catalog.ts — dịch TÊN DANH MỤC + TÊN SẢN PHẨM (đến từ Google
// Sheet bằng tiếng Việt) sang tiếng Anh "hợp ngữ cảnh", rồi nướng ra từ điển tĩnh.
// Chạy: node scripts/gen-i18n-catalog.mjs  (dev server phải đang chạy ở :3005)
//
// Chiến lược: từ điển CỤM (phrase) khớp dài-trước, cộng OVERRIDES cho các tên bất quy tắc
// / có thương hiệu. Tên thuần tiếng Anh sẵn → giữ nguyên (không cần ghi vào dict).
import fs from "node:fs";

const API = "http://localhost:3005/api/catalog";

// ── Tên SESSION (group) + DANH MỤC (category). Khoá = bản thường (lowercase). ──
const CAT = {
  // Sessions
  "chăm sóc cá nhân": "Personal Care",
  "giỏ tạp hóa": "Grocery Basket",
  "hàng thiết yếu": "Essentials",
  "mùa worldcup": "World Cup Season",
  "nhà cửa & vệ sinh": "Home & Cleaning",
  "trang sức": "Jewelry",
  "túi ghép - đôi - đa dạng": "Combo / Pair / Variety Bags",
  "túi đơn ghép - đôi - đa dạng": "Single / Pair / Variety Bags",
  "hè-đẹp-khỏe": "Summer · Beauty · Wellness",
  "hè - đẹp - khỏe": "Summer · Beauty · Wellness",
  // Chuyên trang / service tiles
  "đàn ông đích thực": "Real Men",
  "thế giới phái đẹp": "Women's World",
  "liên hệ dịch vụ - affree": "Contact Services - Affree",
  "làm hồ sơ hộ": "Document Assistance",
  "đồ uống": "Drinks",
  "đồ ăn": "Food",
  // Categories
  "add-on lab": "Add-on Lab",
  "bia": "Beer",
  "bánh": "Cakes",
  "bánh kẹo": "Snacks & Sweets",
  "bún": "Vermicelli",
  "bỉm tã": "Diapers",
  "camera giám sát": "Security Cameras",
  "chăm sóc nhà cửa": "Home Care",
  "chăm sóc da & vệ sinh": "Skincare & Hygiene",
  "cream lab": "Cream Lab",
  "cà phê": "Coffee",
  "cà phê hạt": "Coffee Beans",
  "các loại bánh": "Breads & Cakes",
  "cơm chiên": "Fried Rice",
  "cơm tay cầm": "Clay Pot Rice",
  "cơm teppan": "Teppan Rice",
  "dầu ăn": "Cooking Oil",
  "f&b": "F&B",
  "fruit tea sector": "Fruit Tea Sector",
  "gel gội": "Shampoo Gel",
  "gel tắm": "Shower Gel",
  "gel tắm gội": "Shower & Shampoo Gel",
  "giày, dép": "Shoes & Sandals",
  "ghế ngồi ô tô": "Car Seats",
  "gia vị": "Seasonings",
  "giặt giũ": "Laundry",
  "gạo": "Rice",
  "hủ tiếu": "Hu Tieu Noodles",
  "kem": "Ice Cream",
  "kem đánh răng": "Toothpaste",
  "lẩu": "Hot Pot",
  "matcha lab": "Matcha Lab",
  "merchandise": "Merchandise",
  "milk tea orbit": "Milk Tea Orbit",
  "miến": "Glass Noodles",
  "mì ramen": "Ramen",
  "mì udon": "Udon",
  "mì cay": "Spicy Noodles",
  "mì gói": "Instant Noodles",
  "mì xào": "Stir-fried Noodles",
  "mì ý": "Spaghetti",
  "món ngon nhà bảy": "Nhà Bảy Specialties",
  "mẹ và bé": "Mom & Baby",
  "mứt, thạch": "Jams & Jellies",
  "ngũ cốc": "Cereals",
  "nui, mì, bún khô": "Dry Pasta & Noodles",
  "nước giặt xả": "Detergent & Softener",
  "nước lau sàn": "Floor Cleaner",
  "nước rửa chén": "Dishwashing Liquid",
  "nước": "Water",
  "nước xả": "Fabric Softener",
  "phụ kiện thời trang": "Fashion Accessories",
  "phin lab": "Phin Lab",
  "phô mai": "Cheese",
  "phụ kiện điện tử": "Electronics Accessories",
  "quần kaki": "Khaki Pants",
  "quần đùi": "Shorts",
  "quần đũi": "Linen Pants",
  "rau củ & trái cây tươi": "Fresh Produce",
  "sản phẩm từ sữa": "Dairy Products",
  "sữa": "Milk",
  "sữa tắm nước hoa": "Perfumed Body Wash",
  "sữa tắm tinh dầu": "Essential Oil Body Wash",
  "sữa tắm tẩy tế bào da chết": "Exfoliating Body Wash",
  "sữa tắm": "Body Wash",
  "sữa bột": "Formula Milk",
  "sữa nước": "Liquid Milk",
  "thiết bị điện tử": "Electronics",
  "thịt heo": "Pork",
  "thịt nguội, thịt sơ chế": "Cold Cuts & Processed Meat",
  "thời trang và phụ kiện": "Fashion & Accessories",
  "thời trang & phụ kiện": "Fashion & Accessories",
  "thức ăn": "Food",
  "thực phẩm": "Groceries",
  "trang sức nam": "Men's Jewelry",
  "trang sức nữ": "Women's Jewelry",
  "trà": "Tea",
  "trà sữa và trà trái cây": "Milk Tea & Fruit Tea",
  "trà sữa": "Milk Tea",
  "trà trái cây": "Fruit Tea",
  "vitamin & sức khỏe": "Vitamins & Health",
  "văn phòng phẩm": "Stationery",
  "xúc xích": "Sausages",
  "ăn dặm, dinh dưỡng": "Baby Food & Nutrition",
  "đá xay": "Smoothies",
  "đồ gia dụng": "Household Goods",
  "đồ khô ngũ cốc": "Dry Goods & Cereals",
  "đồ uống có cồn": "Alcoholic Drinks",
  "đồ uống đóng chai": "Bottled Drinks",
  "đồ chay": "Vegetarian",
  "đồ chơi, học tập": "Toys & Learning",
  "đồ dùng mẹ & bé": "Mom & Baby Supplies",
  "đồ ăn vặt": "Snacks",
  "đồ đông lạnh": "Frozen Food",
};

// ── OVERRIDES: tên SP bất quy tắc / có thương hiệu / dễ dịch sai bằng cụm. Khoá = tên VN ĐÚNG. ──
const OVERRIDES = {
  "Ajinomoto Mì Chính Nhập Khẩu Từ Nhật 1000g": "Ajinomoto MSG Imported from Japan 1000g",
  "Bột ngọt Ajinomoto 454g": "Ajinomoto MSG 454g",
  "Bún Chả Hà Nội": "Hanoi Bún Chả",
  "Bình giữ nhiệt 20oz xanh": "Insulated Bottle 20oz Blue",
  "Bánh croissant choco 45g": "Choco Croissant 45g",
  "Bánh quy bơ & cacao Danisa Abbracci hộp 168g": "Danisa Abbracci Butter & Cocoa Cookies 168g box",
  "Bánh snack Nabati Siip vị bắp rang hộp 80g": "Nabati Siip Popcorn-flavored Snack 80g box",
  "Bộ Củ Sạc Baseus C to C 20W Đen": "Baseus C-to-C 20W Charger Set Black",
  "Camera Wifi Trong Nhà EZVIZ H6C G1 8MP": "EZVIZ H6C G1 8MP Indoor Wifi Camera",
  "Camera hành động DJI Osmo Action 6 máy quay hành trình": "DJI Osmo Action 6 Action Camera",
  "Cathy Băng Keo Trong 1P8": "Cathy Clear Tape 1P8",
  "Chân Gà Rút Xương Cung Đình Heyyo 26g": "Cung Đình Heyyo Boneless Chicken Feet 26g",
  "Chân Gà Rút Xương Ohayo CayTê 60g": "Ohayo CayTê Boneless Chicken Feet 60g",
  "Comfort Nước Xả Vải Giữ Màu 1 Lần Xả Hương Ban Mai 3.1L": "Comfort Color-Care 1-Rinse Fabric Softener Morning Breeze 3.1L",
  "Cơm ba chỉ bò Úc": "Australian Beef Belly Rice",
  "Cơm chiên hải sản đặc biệt lá chanh ớt xiêm xanh": "Special Seafood Fried Rice with Lime Leaves & Green Chili",
  "Cơm Trắng Bò Xào Khoai Tây": "Steamed Rice with Beef & Potato Stir-fry",
  "Cơm Xanh Teppan Bò Lúc Lắc": "Green Teppan Shaking Beef Rice",
  "Cơm Chiên Bò Bugger": "Beef Burger Fried Rice",
  "Cơm Chiên Dưa Bò": "Pickled Mustard & Beef Fried Rice",
  "Dầu Gội Head & Shoulders Bạc Hà 625ml": "Head & Shoulders Mint Shampoo 625ml",
  "Dầu Gội Pantene Ngăn Rụng Tóc 300g": "Pantene Anti-Hair Loss Shampoo 300g",
  "Dầu ăn Neptune Light 1L": "Neptune Light Cooking Oil 1L",
  "Dầu ăn dặm cá hồi Anpaso 100ml": "Anpaso Salmon Weaning Oil 100ml",
  "Friso Gold 4, 2 - 6 tuổi, 800g": "Friso Gold 4, ages 2-6, 800g",
  "Gạo thơm đặc sản ST25 Neptune 5kg": "ST25 Neptune Premium Fragrant Rice 5kg",
  "Gel Gội KEYONE MEN Nano Bạc (Chai 500ml)": "KEYONE MEN Nano Silver Shampoo Gel (500ml Bottle)",
  "Gel Gội KEYONE MEN Nano Bạc (Chai 750ml)": "KEYONE MEN Nano Silver Shampoo Gel (750ml Bottle)",
  "Gel Gội KEYONE MEN Tro Núi Lửa Jeju (Chai 500ml)": "KEYONE MEN Jeju Volcanic Ash Shampoo Gel (500ml Bottle)",
  "Gel Gội KEYONE MEN Tro Núi Lửa Jeju (Chai 750ml)": "KEYONE MEN Jeju Volcanic Ash Shampoo Gel (750ml Bottle)",
  "Gel Tắm KEYONE MEN Nano Bạc (Chai 500ml)": "KEYONE MEN Nano Silver Shower Gel (500ml Bottle)",
  "Gel Tắm KEYONE MEN Nano Bạc (Chai 750ml)": "KEYONE MEN Nano Silver Shower Gel (750ml Bottle)",
  "Gel Tắm KEYONE MEN Tro Núi Lửa Jeju (Chai 500ml)": "KEYONE MEN Jeju Volcanic Ash Shower Gel (500ml Bottle)",
  "Gel Tắm KEYONE MEN Tro Núi Lửa Jeju (Chai 750ml)": "KEYONE MEN Jeju Volcanic Ash Shower Gel (750ml Bottle)",
  "Ghế ngồi ô tô Animo OneFit Isofix 360 (0-36kg, R44, CS008, Onyx)": "Animo OneFit Isofix 360 Car Seat (0-36kg, R44, CS008, Onyx)",
  "Giày thể thao nam LAKINTA": "LAKINTA Men's Sneakers",
  "Gạo thơm đặc sản ST25 Neptune 5kg ": "ST25 Neptune Premium Fragrant Rice 5kg",
  "Hạt nêm Knorr thịt thăn 900g": "Knorr Pork Loin Seasoning 900g",
  "Hồng Trà Sữa size L": "Black Milk Tea size L",
  "Kem Cà Phê Muối 7-Eleven 60g": "7-Eleven Salted Coffee Ice Cream 60g",
  "Kem Sô Cô La Chip 7-Eleven 60g": "7-Eleven Chocolate Chip Ice Cream 60g",
  "Kem đánh răng P/S muối hồng & hoa cúc 230g": "P/S Pink Salt & Chrysanthemum Toothpaste 230g",
  "Khăn Giấy Ướt Bobby 100M": "Bobby Wet Wipes 100pcs",
  "Kệ giặt di động Nachi": "Nachi Portable Laundry Rack",
  "Lifebuoy Sữa Tắm Dưỡng Ẩm Chăm Sóc Da Diệt Khuẩn 800g": "Lifebuoy Moisturizing Antibacterial Body Wash 800g",
  "Lẩu Song Hỷ": "Double Happiness Hot Pot",
  "Lẩu Nấm Chay 2 Người": "Vegetarian Mushroom Hot Pot (serves 2)",
  "Lẩu Thái Chua Cay Nhà Bảy (kèm bún)": "Nhà Bảy Thai Hot & Sour Hot Pot (with vermicelli)",
  "Lẩu Thái chay 2 người": "Thai Vegetarian Hot Pot (serves 2)",
  "Lẩu Thái thập cẩm thịt bò ba chỉ 2 người": "Thai Mixed Hot Pot with Beef Belly (serves 2)",
  "Magic Nồi Chiên Không Dầu ECO AC-162 Dung Tích 8L": "Magic ECO AC-162 Air Fryer 8L",
  "Milaross Đầm Sát Nách Bé Gái Xòe Đính Nơ": "Milaross Girls' Sleeveless Flared Dress with Bow",
  "Mì Hảo Hảo tôm chua cay 75g": "Hảo Hảo Hot & Sour Shrimp Noodles 75g",
  "Mì Omachi sườn hầm 80g": "Omachi Stewed Rib Noodles 80g",
  "Mì Samyang Gà Cay Ly 70g": "Samyang Spicy Chicken Noodle Cup 70g",
  "Mì Siukay Acecook vị hải sản 128g": "Acecook Siukay Seafood Noodles 128g",
  "Mì Xào Khô Shin Ramyun Toomba 137g": "Shin Ramyun Toomba Dry Stir-fried Noodles 137g",
  "Mỳ Ý bò bằm xúc xích phô mai đút lò": "Baked Spaghetti with Minced Beef, Sausage & Cheese",
  "Nui Meizan cao cấp 400g": "Meizan Premium Macaroni 400g",
  "Ngũ cốc gạo lức huyết rồng Xuân An bịch 400g": "Xuân An Red Brown Rice Cereal 400g bag",
  "Nước Suối": "Bottled Water",
  "Nước Chanh Sả": "Lemongrass Lime Juice",
  "Nước Dừa Tiện Lợi CDK Size L": "CDK Convenient Coconut Water Size L",
  "Nước Hoa Vô Thường": "Vô Thường Perfume",
  "Nước Uống Đóng Chai 7-Eleven 500ml": "7-Eleven Bottled Water 500ml",
  "Nước giặt Omo Matic cửa trước 2.8kg": "Omo Matic Front-load Laundry Detergent 2.8kg",
  "Nước mắm Nam Ngư 900ml": "Nam Ngư Fish Sauce 900ml",
  "Nước rửa chén Sunlight chanh": "Sunlight Lemon Dishwashing Liquid",
  "Nước tương Tam thái tử Nhất ca 500ml": "Tam Thái Tử Nhất Ca Soy Sauce 500ml",
  "Nước tắm thảo dược Lovely - Dành cho bé sơ sinh từ 0-3 tuổi 500ml": "Lovely Herbal Bath Wash - for newborns 0-3 yrs 500ml",
  "Phô mai La Vache Quirit vị truyền thống 112g": "La Vache Qui Rit Traditional Cheese 112g",
  "Pin AA Duracell 2 viên": "Duracell AA Batteries 2-pack",
  "Pizza DH Buldak Gà Nướng Cay 85g": "DH Buldak Spicy Grilled Chicken Pizza 85g",
  "Pizza DH Bulgogi Thịt Nướng 85g": "DH Bulgogi Grilled Meat Pizza 85g",
  "Quần KAKI Jeans Ống Rộng Ver 2 WIDE LEG Calem.Club": "Calem.Club Wide-Leg Khaki Jeans Ver 2",
  "Quần kaki dài bé trai Animo HN0126070 (2-5Y, Kem)": "Animo Boys' Long Khaki Pants HN0126070 (2-5Y, Cream)",
  "Quần Đùi Nữ Mặc Nhà Ống Rộng Nỉ Da Cá Lovena QN02": "Lovena Women's Wide-Leg Fleece Home Shorts QN02",
  "Quần đũi ống rộng dáng dài UNDERCOOL": "UNDERCOOL Long Wide-Leg Linen Pants",
  "Rau Xào Thập Cẩm Chay": "Stir-fried Mixed Vegetables (Vegetarian)",
  "Sunlight Nước Rửa Chén Chanh 400g": "Sunlight Lemon Dishwashing Liquid 400g",
  "Sữa Nước Ensure Vani 237ml": "Ensure Vanilla Milk 237ml",
  "Sữa Tắm Nước Hoa Morning Blush 500ml": "Morning Blush Perfumed Body Wash 500ml",
  "Sữa Tắm Nước Hoa Sunny Grace 500ml": "Sunny Grace Perfumed Body Wash 500ml",
  "Sữa Tắm Nước Hoa Twilight Charm 500ml": "Twilight Charm Perfumed Body Wash 500ml",
  "Sữa Tắm Tinh Dầu Summer Splash 500ml": "Summer Splash Essential Oil Body Wash 500ml",
  "Sữa Tắm Tinh Dầu Toscana Glow 500ml": "Toscana Glow Essential Oil Body Wash 500ml",
  "Sữa Tắm Tẩy Tế Bào Da Chết Mát Lành Đồng Xanh 500ml": "Cool Green Field Exfoliating Body Wash 500ml",
  "Sữa Tắm Tẩy Tế Bào Da Chết Đánh Thức Cao Nguyên 500ml": "Highland Awakening Exfoliating Body Wash 500ml",
  "Sữa Tắm Tẩy Tế Bào Da Chết Ấm Áp Núi Rừng 500ml": "Warm Forest Exfoliating Body Wash 500ml",
  "Sữa Yến Mạch Oatside Nguyên Vị 180ml": "Oatside Original Oat Milk 180ml",
  "Sữa chua uống Yakult lốc 5 x 65ml": "Yakult Drinking Yogurt 5 x 65ml pack",
  "Sữa hạt macca TH True nut 1L": "TH True Nut Macadamia Milk 1L",
  "Sữa tươi Vinamilk có đường 1L": "Vinamilk Sweetened Fresh Milk 1L",
  "Sữa tươi nguyên chất tiệt trùng DEVONDALE MILK 1L": "Devondale Pure UHT Fresh Milk 1L",
  "Sữa tươi tiệt trùng TH có đường 48 x 110ml": "TH Sweetened UHT Fresh Milk 48 x 110ml",
  "Sữa tắm tinh dầu Botanica Breeze 500ml": "Botanica Breeze Essential Oil Body Wash 500ml",
  "Sữa đặc Ông Thọ lon 380g": "Ông Thọ Condensed Milk 380g can",
  "TOPVALU Chả Giò Rế Tôm Thịt 300g": "TOPVALU Pork & Shrimp Spring Rolls 300g",
  "TOPVALU Mực Ống Cắt Khoanh Đông Lạnh 200g": "TOPVALU Frozen Sliced Squid Rings 200g",
  "TVC Áo Thun Nữ Cổ Tròn Công Nghệ Chống UV Và PFC Màu Đỏ Size S": "TVC Women's Round-Neck T-shirt UV & PFC Protection Red Size S",
  "Teppy Cam Chai 327ml": "Teppy Orange Juice 327ml bottle",
  "Thùng 24 lon Bia Heineken Silver 250ml": "Heineken Silver Beer Case of 24 x 250ml cans",
  "Thạch trái cây Co.op Select kg": "Co.op Select Fruit Jelly (per kg)",
  "Thịt heo xay C.P 200g": "C.P Ground Pork 200g",
  "Thịt đùi heo C.P khay 300g": "C.P Pork Leg 300g tray",
  "Thức uống lúa mạch Nestlé Milo sữa 3in1 – 330g": "Nestlé Milo 3-in-1 Malt Milk Drink – 330g",
  "Thực phẩm bảo vệ sức khỏe Healthy Care Kids High Strength DHA": "Healthy Care Kids High Strength DHA Supplement",
  "Trà Hoa Cúc Hạt É": "Chrysanthemum Basil Seed Tea",
  "Trà Sữa Oolong Rang size XL": "Roasted Oolong Milk Tea size XL",
  "Trà Sữa Phúc Long (L)": "Phúc Long Milk Tea (L)",
  "Trà Vải Lài (L)": "Jasmine Lychee Tea (L)",
  "Trà sữa thạch trái cây": "Fruit Jelly Milk Tea",
  "Trà sữa trân châu trắng": "White Pearl Milk Tea",
  "Trà sữa trân châu đen": "Black Pearl Milk Tea",
  "Trà xanh Không Độ chanh 455ml": "Không Độ Lemon Green Tea 455ml",
  "Trà đen Phúc Long 200g": "Phúc Long Black Tea 200g",
  "Táo Gala Hand&Hand Hộp 500g": "Hand&Hand Gala Apples 500g box",
  "Tã quần Moony Natural/Moony Dịu nhẹ (XL, 32 miếng)": "Moony Natural / Moony Gentle Diaper Pants (XL, 32 pcs)",
  "Tương ớt Cholimex cay nồng chai 270g": "Cholimex Hot Chili Sauce 270g bottle",
  "Vớ nam dài Co.op Select": "Co.op Select Men's Long Socks",
  "Xe vệ sinh đường phố có âm thanh đèn RFD695458 C512": "Street Sweeper Toy with Sound & Lights RFD695458 C512",
  "Xúc xích heo dinh dưỡng Vissan 5 cây x 35g": "Vissan Nutritious Pork Sausages 5 x 35g",
  "Xương heo có thịt C.P 300g": "C.P Pork Bones with Meat 300g",
  "Xốt mayonnaise Ajinomoto Aji-mayo chua béo chai 260g": "Ajinomoto Aji-mayo Creamy-Tangy Mayonnaise 260g bottle",
  "Đường trắng Biên Hòa 1kg": "Biên Hòa White Sugar 1kg",
  "Cà Phê Sữa Đá (M)": "Iced Milk Coffee (M)",
  "Cà phê G7 3in1 hộp 21 gói": "G7 3-in-1 Coffee 21-stick box",
  "Cà phê rang pha trộn Arabica Culi 200g": "Arabica Culi Roasted Coffee Blend 200g",
  "Cà phê đen đá Nescafé Café Việt 560g": "Nescafé Café Việt Iced Black Coffee 560g",
  // MENCODE Hemp series
  "GEL GỘI MENCODE DƯỠNG TÓC HEMP N' BERGAMOT 350G": "MENCODE Hair Care Shampoo Gel Hemp n' Bergamot 350g",
  "GEL GỘI MENCODE DƯỠNG TÓC HEMP N' BERGAMOT 630G": "MENCODE Hair Care Shampoo Gel Hemp n' Bergamot 630g",
  "GEL GỘI MENCODE SẠCH GÀU HEMP N' CITRUS LIMON 350G": "MENCODE Anti-Dandruff Shampoo Gel Hemp n' Citrus Limon 350g",
  "GEL GỘI MENCODE SẠCH GÀU HEMP N' CITRUS LIMON 630G": "MENCODE Anti-Dandruff Shampoo Gel Hemp n' Citrus Limon 630g",
  "GEL GỘI MENCODE SẠCH KHỎE HEMP N' CEDARWOOD 350G": "MENCODE Healthy Clean Shampoo Gel Hemp n' Cedarwood 350g",
  "GEL GỘI MENCODE SẠCH KHỎE HEMP N' CEDARWOOD 630G": "MENCODE Healthy Clean Shampoo Gel Hemp n' Cedarwood 630g",
  "GEL TẮM MENCODE SẠCH KHÁNG KHUẨN HEMP N' CEDARWOOD 630G": "MENCODE Antibacterial Shower Gel Hemp n' Cedarwood 630g",
  "GEL TẮM MENCODE SẠCH KHỬ MÙI HEMP N' BERGAMOT 630G": "MENCODE Deodorizing Shower Gel Hemp n' Bergamot 630g",
  "GEL TẮM MENCODE SẠCH NGỪA MỤN HEMP N' CITRUS LIMON 630G": "MENCODE Acne-Prevention Shower Gel Hemp n' Citrus Limon 630g",
  "GEL TẮM GỘI 2 IN 1 MENCODE HEMP N' BERGAMOT 630G": "MENCODE 2-in-1 Shower & Shampoo Gel Hemp n' Bergamot 630g",
  "GEL TẮM GỘI 2 IN 1 MENCODE HEMP N' CEDARWOOD 630G": "MENCODE 2-in-1 Shower & Shampoo Gel Hemp n' Cedarwood 630g",
  "GEL TẮM GỘI 2 IN 1 MENCODE HEMP N' CITRUS LIMON 630G": "MENCODE 2-in-1 Shower & Shampoo Gel Hemp n' Citrus Limon 630g",
  // ALO CLEAN home-care line
  "Nước Lau Sàn ALO CLEAN Lavender (Can 1L)": "ALO CLEAN Lavender Floor Cleaner (1L Can)",
  "Nước Lau Sàn ALO CLEAN Lavender (Can 3.8L)": "ALO CLEAN Lavender Floor Cleaner (3.8L Can)",
  "Nước Lau Sàn ALO CLEAN Bạc Hà & Quế (Can 1L)": "ALO CLEAN Mint & Cinnamon Floor Cleaner (1L Can)",
  "Nước Lau Sàn ALO CLEAN Bạc Hà & Quế (Can 3.8L)": "ALO CLEAN Mint & Cinnamon Floor Cleaner (3.8L Can)",
  "Nước Lau Sàn ALO CLEAN Sả Chanh (Can 1L)": "ALO CLEAN Lemongrass & Lime Floor Cleaner (1L Can)",
  "Nước Lau Sàn ALO CLEAN Sả Chanh (Can 3.8L)": "ALO CLEAN Lemongrass & Lime Floor Cleaner (3.8L Can)",
  "Nước Lau Sàn ALO CLEAN Hương Hoa (Can 1L)": "ALO CLEAN Floral Floor Cleaner (1L Can)",
  "Nước Lau Sàn ALO CLEAN Hương Hoa (Can 3.8L)": "ALO CLEAN Floral Floor Cleaner (3.8L Can)",
  "Nước Giặt Xả ALO CLEAN Hương Hoa Ban Mai (Can 2L)": "ALO CLEAN Morning Floral Detergent & Softener (2L Can)",
  "Nước Giặt Xả ALO CLEAN Hương Hoa Thơm Mát (Can 2L)": "ALO CLEAN Fresh Floral Detergent & Softener (2L Can)",
  "Nước Rửa Chén ALO CLEAN Hương Chanh (Chai 750ml)": "ALO CLEAN Lemon Dishwashing Liquid (750ml Bottle)",
  "Nước Rửa Chén ALO CLEAN Trà Xanh (Chai 750ml)": "ALO CLEAN Green Tea Dishwashing Liquid (750ml Bottle)",
  // Túi combo (tu.tenTui) — tên marketing, dịch thoát nghĩa
  "Nữ Hợp Dễ Chọn": "Women's Easy-Pick Set",
  "Nữ Xinh Êm Nhà 2": "Pretty & Cozy Home Set 2",
  "Nữ Hợp Vừa Tầm": "Women's Value Set",
  "Trọn Bộ Gọn Nhẹ": "Complete Light Set",
  "Đa Brand Vừa Tầm 2": "Multi-Brand Value Set 2",
  "Đa Hệ An Tâm 3": "Multi-System Worry-Free Set 3",
  "Gia Nội Nhà Đủ 6": "Full Household Set 6",
  "Nữ Xinh Tiện Dùng": "Pretty & Handy Set",
  "Nam Gọn An Tâm": "Men's Compact Worry-Free Set",
  "Quà Gọn Hợp Gu": "Compact Gift to Your Taste",
  "Quà Ấm An Tâm": "Warm Worry-Free Gift",
  "Quà Ấm Hợp Gu": "Warm Gift to Your Taste",
  "Tech Hay Tiện Dùng": "Handy Tech Set",
  "Sành Tech Êm Nhà": "Smart Tech Home Set",
  "Mặc Đẹp Dễ Chọn": "Easy-Pick Style Set",
  "Phong Cách Quần Xịn": "Premium Pants Style",
  "Phong Cách Quần Êm": "Comfy Pants Style",
  "Phong Cách Quần Mát": "Cool Pants Style",
  "Đa Brand Gọn Nhẹ 2": "Multi-Brand Light Set 2",
};

// Tên chứa thương hiệu/danh từ riêng tiếng Việt — CỐ Ý giữ nguyên, không cảnh báo "còn sót".
const PROPER_NOUNS = ["Nam Ngư", "Hảo Hảo", "Không Độ", "Biên Hòa", "Ông Thọ", "Vô Thường", "Phúc Long",
  "Nhà Bảy", "Café Việt", "Việt", "Brûlée", "Crème", "Nestlé", "Café", "Xuân An", "Tam Thái Tử",
  "Nhất Ca", "Cung Đình", "CayTê", "Bún Chả", "chỉ"];

// ── Từ điển CỤM cho phần còn lại (món ăn, trang sức…). Khớp DÀI trước. ──
const PHRASES = {
  // Jewelry — danh từ + biến thể "nam"
  "Bông tai nam": "Men's Earrings", "Bông tai": "Earrings",
  "Mặt dây chuyền nam": "Men's Pendant", "Mặt dây chuyền Nam": "Men's Pendant", "Mặt dây chuyền": "Pendant",
  "Dây chuyền nam": "Men's Necklace", "Dây chuyền": "Necklace",
  "Dây cổ nam": "Men's Necklace", "Dây cổ": "Necklace",
  "Lắc tay nam": "Men's Bracelet", "Lắc tay": "Bracelet",
  "Vòng tay nam": "Men's Bracelet", "Vòng tay": "Bracelet",
  "Hạt Charm": "Charm Bead",
  "Kiềng cưới": "Wedding Bangle", "Kiềng": "Bangle",
  "Cài áo nam": "Men's Lapel Pin", "Cài áo": "Lapel Pin",
  "Măng Sét nam": "Men's Cufflinks", "Măng Sét": "Cufflinks",
  "Tranh chữ Lộc": "'Prosperity' Calligraphy Plaque", "Tranh chữ Tài": "'Talent' Calligraphy Plaque",
  "Tranh chữ": "Calligraphy Plaque", "Tranh": "Gold Plaque",
  "Đồng vàng Kỷ niệm": "Commemorative Gold Coin",
  "Vàng Mừng Cưới": "Wedding Gold",
  // Materials & stones
  "Bạch kim": "Platinum",
  "Vàng trắng Ý": "Italian White Gold", "Vàng Trắng Ý": "Italian White Gold", "Vàng Ý trắng": "Italian White Gold",
  "Vàng trắng": "White Gold", "Vàng Trắng": "White Gold",
  "Kim cương": "Diamond",
  "đính ngọc trai": "with Pearls", "Đính ngọc trai": "with Pearls", "đính Ngọc Trai": "with Pearls",
  "đính Ngọc trai": "with Pearls", "Đính Ngọc Trai": "with Pearls", "đính Ngọc Trai Akoya": "with Akoya Pearls",
  "Đính đá ECZ": "with ECZ Stones", "đính đá ECZ": "with ECZ Stones",
  "Đính đá Sapphire": "with Sapphire", "đính đá Sapphire": "with Sapphire",
  "đính đá": "with Stones", "Đính đá": "with Stones",
  "Bạc Ý": "Italian Silver", "Vàng": "Gold", "Bạc": "Silver", "Ý": "Italian",
  "hình bông hoa": "flower-shaped", "hình trái tim": "heart-shaped", "cỏ 4 lá": "four-leaf clover",
  // Collections (poetic)
  "Thuận Buồm Xuôi Gió": "Smooth Sailing",
  "Vương Xà Trấn Bảo": "Guardian Serpent",
  "Lá Ngọc Cành Vàng": "Jade & Gold",
  "Người Truyền Lửa": "The Firekeeper",
  "Mạnh mẽ vươn tầm": "Rise Strong",
  "Trầu Cau": "Betel & Areca",
  "Lời Vàng Ý Ngọc": "Words of Gold",
  "Định Ước Uyên Ương": "Lovebirds' Vow",
  "Uyên Ương Đồng Tâm": "Devoted Lovebirds",
  "Niềm tin": "Faith",
  "Friendzone Breaker chữ Forever": "Friendzone Breaker 'Forever'",
  "chữ Forever": "'Forever'",
  "Bảo Trư Tựu Phúc": "Blessed Pig", "Hoàng Kê Minh Cát": "Golden Rooster",
  "Kim Long Phi Vân": "Soaring Golden Dragon", "Thiên Tuất Hộ Gia": "Guardian Dog",
  "chữ Lộc": "'Prosperity'", "chữ Tài": "'Talent'",
  "Hoa sen": "Lotus", "Song ngư": "Pisces", "Rồng": "Dragon",
  "BST Mancode": "Mancode Collection",
  // Food — rice dishes
  "Cơm Chiên": "Fried Rice", "Cơm chiên": "Fried Rice",
  "Cơm Tay Cầm": "Clay Pot Rice", "Cơm tay cầm": "Clay Pot Rice",
  "Cơm Teppan": "Teppan Rice",
  // Ingredients / modifiers
  "Ba Rọi Kim Chi": "Kimchi Pork Belly", "Ba Rọi": "Pork Belly", "ba chỉ": "pork belly",
  "Kim Chi": "Kimchi", "Kim chi": "Kimchi",
  "Bò Bằm Trứng": "Minced Beef & Egg", "Bò Bằm": "Minced Beef",
  "Bò Lúc Lắc": "Shaking Beef", "Bò Xào Rau": "Beef & Vegetable Stir-fry", "Bò Xào": "Stir-fried Beef",
  "Bò Úc": "Australian Beef", "bò Úc": "Australian beef", "Bò": "Beef", "bò": "beef",
  "Dương Châu Xúc Xích Đức": "Yangzhou with German Sausage", "Dương Châu Trứng": "Yangzhou with Egg", "Dương Châu": "Yangzhou",
  "Xúc Xích Đức": "German Sausage", "Xúc Xích": "Sausage",
  "Gà Rán": "Fried Chicken", "Gà Rô Ti Sốt BBQ": "BBQ Roast Chicken", "Gà Rô Ti": "Roast Chicken",
  "Gà Sốt Cay": "Spicy Chicken", "Gà Sốt Tiêu Đen": "Black Pepper Chicken", "Gà Xé": "Shredded Chicken",
  "Gà cay": "Spicy Chicken", "Gà Cay": "Spicy Chicken", "Gà": "Chicken", "gà": "chicken",
  "Sốt Cay Hong Kong": "Hong Kong Spicy Sauce", "Sốt BBQ": "BBQ Sauce", "Sốt Tiêu Đen": "Black Pepper Sauce",
  "Xốt Tiêu Đen": "Black Pepper Sauce", "Sốt Cà": "Tomato Sauce", "Sốt": "Sauce", "Xốt": "Sauce",
  "Tiêu Đen": "Black Pepper",
  "Hải Sản": "Seafood", "hải sản": "seafood", "Hải sản": "Seafood",
  "Tôm Trứng": "Shrimp & Egg", "Tôm": "Shrimp",
  "Sườn Sốt BBQ": "BBQ Pork Ribs", "Sườn Sốt Cay Hong Kong": "Hong Kong Spicy Pork Ribs", "Sườn": "Pork Ribs",
  "Cá Mặn Gà Xé": "Salted Fish & Shredded Chicken", "Cá Mặn": "Salted Fish", "Chả Cá Nhật": "Japanese Fish Cake", "Chả Cá": "Fish Cake",
  "Thập Cẩm": "Mixed", "thập cẩm": "mixed",
  "Xá Xíu": "Char Siu", "Xào Rau": "with Vegetables", "Rau Xào": "Stir-fried Vegetables", "Rau Củ": "Vegetables",
  "Khoai Tây": "Potato", "Lúc Lắc": "Shaking", "đặc biệt": "special", "Đặc biệt": "Special",
  "Chay": "Vegetarian", "chay": "vegetarian",
  // Noodles
  "Mì Xào Giòn": "Crispy Fried Noodles", "Mì Xào": "Stir-fried Noodles", "Mì xào": "Stir-fried Noodles",
  "Mì Ý Xào": "Stir-fried Spaghetti", "Mì Ý": "Spaghetti", "Mỳ Ý": "Spaghetti",
  "Mì Udon xào": "Stir-fried Udon", "Mì Udon": "Udon",
  "Mì Ramen": "Ramen", "Mì cay": "Spicy Noodles", "Mì Cay": "Spicy Noodles",
  "Nui Xào": "Stir-fried Macaroni", "Nui": "Macaroni",
  "Miến xào": "Stir-fried Glass Noodles", "Miến": "Glass Noodles",
  "Hủ Tiếu Xào": "Stir-fried Hu Tieu", "Hủ tiếu": "Hu Tieu", "Hủ Tiếu": "Hu Tieu",
  "Hàn Quốc": "Korean", "4 Mùa": "Four Seasons", "2 Người": "(serves 2)", "2 người": "(serves 2)",
  "Lẩu Thái": "Thai Hot Pot", "Lẩu Nấm": "Mushroom Hot Pot", "Lẩu": "Hot Pot", "Nấm": "Mushroom",
  "Chua Cay": "Hot & Sour", "chua cay": "hot & sour",
  // Tea / drinks
  "Trà Sữa": "Milk Tea", "Trà sữa": "Milk Tea", "Trà": "Tea",
  "trân châu trắng": "white pearls", "trân châu đen": "black pearls", "trân châu": "pearls",
  "thạch trái cây": "fruit jelly",
  "Nước": "Water",
  "Thịt Bò": "Beef", "Xé": "Shredded", "tôm": "shrimp", "Xào": "Stir-fried", "xào": "stir-fried",
  "Đá xay": "Blended", "Bia": "Beer", "Lon": "Can", "lon": "can", "lốc": "pack", "Lốc": "Pack",
  // generic leftovers
  "Trứng": "Egg", "Cơm": "Rice", "Mì": "Noodles", "Bánh": "Cake", "Sữa": "Milk", "Cá": "Fish", "Rau": "Vegetables", "Thịt": "Pork",
};

function decimalDot(s) {
  return s.replace(/(\d),(\d)/g, "$1.$2");
}

const nfc = (s) => s.normalize("NFC");
// Khoá đã chuẩn hoá NFC để khớp với dữ liệu (Sheet trộn NFC/NFD).
const PHRASES_N = Object.fromEntries(Object.entries(PHRASES).map(([k, v]) => [nfc(k), v]));
const OVERRIDES_N = Object.fromEntries(Object.entries(OVERRIDES).map(([k, v]) => [nfc(k), v]));
const sortedPhrases = Object.keys(PHRASES_N).sort((a, b) => b.length - a.length);

function phraseTranslate(name) {
  let s = name; // đã NFC
  for (const vi of sortedPhrases) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${vi.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "giu");
    s = s.replace(re, PHRASES_N[vi]);
  }
  s = decimalDot(s).replace(/\s{2,}/g, " ").trim();
  return s;
}

const VI_RE = /[ăâđêôơưà-ỹÀ-Ỹ]/;

const res = await fetch(API);
const data = await res.json();
const products = data.products || [];
const tuiNames = (data.tui || []).map((t) => t.tenTui).filter(Boolean);
const allNames = [...new Set([...products.map((p) => p.name), ...tuiNames].filter(Boolean))];

const PRODUCT_EN = {};
const leftover = [];
for (const rawName of allNames) {
  const name = nfc(rawName);
  const en = OVERRIDES_N[name] ?? phraseTranslate(name);
  if (en === name) continue; // không đổi (tên thuần tiếng Anh) → fallback giữ nguyên, khỏi ghi
  PRODUCT_EN[name] = en;
  // còn sót tiếng Việt (trừ thương hiệu cố ý giữ) → cần bổ sung
  const stripped = PROPER_NOUNS.reduce((acc, pn) => acc.split(nfc(pn)).join(""), en);
  if (VI_RE.test(stripped)) leftover.push([name, en]);
}

// Báo cáo các trường hợp còn sót để rà
console.log(`Tổng SP: ${allNames.length} | cần dịch (VI): ${Object.keys(PRODUCT_EN).length} | còn sót VI: ${leftover.length}`);
if (leftover.length) {
  console.log("\n=== CÒN SÓT TIẾNG VIỆT (cần thêm phrase/override) ===");
  for (const [vi, en] of leftover) console.log(`  ${vi}  =>  ${en}`);
}

const header = `// ⚙️ TỰ SINH bởi scripts/gen-i18n-catalog.mjs — KHÔNG sửa tay.
// Dịch tên DANH MỤC + TÊN SẢN PHẨM (nguồn Google Sheet tiếng Việt) sang tiếng Anh,
// dùng khi vị trí ở nước ngoài (lang = "en"). Tên không có trong dict → giữ nguyên tiếng Việt.
import type { Lang } from "./i18n";

`;

const catLines = Object.entries(CAT).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
const prodLines = Object.entries(PRODUCT_EN).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");

const body = `/** Danh mục + tên session. Khoá = bản tiếng Việt viết thường. */
export const CAT_EN: Record<string, string> = {
${catLines}
};

/** Tên sản phẩm. Khoá = tên tiếng Việt gốc (đúng từng ký tự). */
export const PRODUCT_EN: Record<string, string> = {
${prodLines}
};

/** Dịch tên danh mục / session. vi → giữ nguyên; en → tra CAT_EN (chuẩn hoá NFC, gộp khoảng trắng, không phân biệt hoa thường). */
export function catLabel(lang: Lang, name?: string | null): string {
  const s = (name ?? "").trim();
  if (lang !== "en" || !s) return s;
  const key = s.normalize("NFC").replace(/\\s+/g, " ").toLowerCase();
  return CAT_EN[key] ?? s;
}

/** Dịch tên sản phẩm. vi → giữ nguyên; en → tra PRODUCT_EN (chuẩn hoá NFC), không có thì giữ nguyên (an toàn). */
export function productLabel(lang: Lang, name?: string | null): string {
  const s = (name ?? "").trim();
  if (lang !== "en" || !s) return s;
  return PRODUCT_EN[s.normalize("NFC")] ?? s;
}
`;

fs.writeFileSync("lib/i18n-catalog.ts", header + body);
console.log("\n✅ Đã ghi lib/i18n-catalog.ts");
