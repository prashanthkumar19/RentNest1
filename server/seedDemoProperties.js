
require("dotenv").config();

const mongoose = require("mongoose");
const Property = require("./models/Property");

const OWNER_ID = "6b1d330ebeedbc2dfd53ab69";

const demoProperties = [
  { title: "Demo 2BHK House - Rajampet", city: "Rajampet", locality: "Boyanapalli", type: "House", bedrooms: 2, bathrooms: 2, rent: 8500, purpose: "Rent", furnishing: "Semi-Furnished", area: 1100 },
  { title: "Demo 1BHK Apartment - Rajampet", city: "Rajampet", locality: "Railway Station Road", type: "Apartment", bedrooms: 1, bathrooms: 1, rent: 5500, purpose: "Rent", furnishing: "Unfurnished", area: 650 },
  { title: "Demo 3BHK Villa - Rajampet", city: "Rajampet", locality: "Srinivasa Nagar", type: "Villa", bedrooms: 3, bathrooms: 3, rent: 15000, purpose: "Rent", furnishing: "Furnished", area: 1800 },
  { title: "Demo Residential Plot - Rajampet", city: "Rajampet", locality: "Town Area", type: "Plot", bedrooms: 0, bathrooms: 0, price: 1800000, purpose: "Sale", furnishing: "Unfurnished", area: 1500 },
  { title: "Demo 2BHK Apartment - Rajampet", city: "Rajampet", locality: "Annamacharya University Road", type: "Apartment", bedrooms: 2, bathrooms: 2, rent: 10000, purpose: "Rent", furnishing: "Furnished", area: 1200 },

  { title: "Demo 2BHK Flat - Tirupati", city: "Tirupati", locality: "Tiruchanoor Road", type: "Apartment", bedrooms: 2, bathrooms: 2, rent: 12000, purpose: "Rent", furnishing: "Semi-Furnished", area: 1250 },
  { title: "Demo 3BHK House - Tirupati", city: "Tirupati", locality: "MR Palli", type: "House", bedrooms: 3, bathrooms: 2, rent: 18000, purpose: "Rent", furnishing: "Furnished", area: 1600 },
  { title: "Demo 1BHK Flat - Tirupati", city: "Tirupati", locality: "Renigunta Road", type: "Apartment", bedrooms: 1, bathrooms: 1, rent: 7000, purpose: "Rent", furnishing: "Unfurnished", area: 700 },
  { title: "Demo Villa for Sale - Tirupati", city: "Tirupati", locality: "Mangalam", type: "Villa", bedrooms: 3, bathrooms: 3, price: 6500000, purpose: "Sale", furnishing: "Furnished", area: 2200 },
  { title: "Demo Commercial Shop - Tirupati", city: "Tirupati", locality: "Korlagunta", type: "Shop", bedrooms: 0, bathrooms: 1, rent: 14000, purpose: "Rent", furnishing: "Unfurnished", area: 500 },

  { title: "Demo 2BHK House - Kadapa", city: "Kadapa", locality: "Nagarajupeta", type: "House", bedrooms: 2, bathrooms: 2, rent: 8000, purpose: "Rent", furnishing: "Semi-Furnished", area: 1100 },
  { title: "Demo 3BHK Apartment - Kadapa", city: "Kadapa", locality: "Almaspet", type: "Apartment", bedrooms: 3, bathrooms: 2, rent: 14000, purpose: "Rent", furnishing: "Furnished", area: 1500 },
  { title: "Demo House for Sale - Kadapa", city: "Kadapa", locality: "Chinna Chowk", type: "House", bedrooms: 2, bathrooms: 2, price: 3800000, purpose: "Sale", furnishing: "Semi-Furnished", area: 1300 },
  { title: "Demo Office Space - Kadapa", city: "Kadapa", locality: "Seven Roads", type: "Office", bedrooms: 0, bathrooms: 1, rent: 16000, purpose: "Rent", furnishing: "Unfurnished", area: 900 },
  { title: "Demo Residential Plot - Kadapa", city: "Kadapa", locality: "Kothapeta", type: "Plot", bedrooms: 0, bathrooms: 0, price: 2200000, purpose: "Sale", furnishing: "Unfurnished", area: 1800 },

  { title: "Demo 2BHK Apartment - Anantapur", city: "Anantapur", locality: "Ram Nagar", type: "Apartment", bedrooms: 2, bathrooms: 2, rent: 9000, purpose: "Rent", furnishing: "Semi-Furnished", area: 1150 },
  { title: "Demo 3BHK House - Anantapur", city: "Anantapur", locality: "Aravinda Nagar", type: "House", bedrooms: 3, bathrooms: 2, rent: 13000, purpose: "Rent", furnishing: "Furnished", area: 1550 },
  { title: "Demo 1BHK House - Anantapur", city: "Anantapur", locality: "Old Town", type: "House", bedrooms: 1, bathrooms: 1, rent: 5000, purpose: "Rent", furnishing: "Unfurnished", area: 600 },
  { title: "Demo Villa for Sale - Anantapur", city: "Anantapur", locality: "Srinagar Colony", type: "Villa", bedrooms: 4, bathrooms: 3, price: 7200000, purpose: "Sale", furnishing: "Furnished", area: 2500 },
  { title: "Demo Commercial Shop - Anantapur", city: "Anantapur", locality: "Subash Road", type: "Shop", bedrooms: 0, bathrooms: 1, rent: 11000, purpose: "Rent", furnishing: "Unfurnished", area: 450 },

  { title: "Demo 2BHK House - Rajampet Central", city: "Rajampet", locality: "Gandhi Road", type: "House", bedrooms: 2, bathrooms: 2, rent: 7500, purpose: "Rent", furnishing: "Unfurnished", area: 1000 },
  { title: "Demo 3BHK Flat - Tirupati Central", city: "Tirupati", locality: "Air Bypass Road", type: "Apartment", bedrooms: 3, bathrooms: 3, rent: 20000, purpose: "Rent", furnishing: "Furnished", area: 1700 },
  { title: "Demo Residential Plot - Tirupati", city: "Tirupati", locality: "Chandragiri Road", type: "Plot", bedrooms: 0, bathrooms: 0, price: 3000000, purpose: "Sale", furnishing: "Unfurnished", area: 2000 },
  { title: "Demo 2BHK Flat - Kadapa Central", city: "Kadapa", locality: "RIMS Road", type: "Apartment", bedrooms: 2, bathrooms: 2, rent: 9500, purpose: "Rent", furnishing: "Semi-Furnished", area: 1200 },
  { title: "Demo 2BHK House - Anantapur Central", city: "Anantapur", locality: "Housing Board Colony", type: "House", bedrooms: 2, bathrooms: 2, rent: 8500, purpose: "Rent", furnishing: "Semi-Furnished", area: 1100 }
];

async function seedProperties() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    let added = 0;
    let skipped = 0;

    for (const item of demoProperties) {
      const exists = await Property.findOne({
        owner: OWNER_ID,
        title: item.title
      });

      if (exists) {
        skipped++;
        continue;
      }

      const isSale = item.purpose === "Sale";
      const isCommercial = ["Office", "Shop"].includes(item.type);
      const isPlot = item.type === "Plot";

      await Property.create({
        title: item.title,
        location: `${item.locality}, ${item.city}, Andhra Pradesh`,
        city: item.city,
        locality: item.locality,
        state: "Andhra Pradesh",
        type: item.type,
        category: isPlot ? "Land/Plot" : isCommercial ? "Commercial" : "Residential",
        listingPurpose: item.purpose,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        rent: isSale ? undefined : item.rent,
        price: isSale ? item.price : item.rent,
        furnishing: item.furnishing,
        carpetArea: item.area,
        securityDeposit: isSale ? 0 : item.rent * 2,
        maintenanceCharges: 0,
        address: `${item.locality}, ${item.city}`,
        image: "",
        images: [],
        description: "DEMO SAMPLE LISTING – for RentNest testing only. This is sample property data and does not represent a verified real-world property.",
        amenities: ["Water Supply", "Parking", "Electricity"],
        availabilityStatus: "Available",
        approvalStatus: "Pending",
        owner: OWNER_ID
      });

      added++;
    }

    console.log(`Demo properties added: ${added}`);
    console.log(`Already existing and skipped: ${skipped}`);
    console.log("All new demo listings are Pending admin approval.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProperties();
