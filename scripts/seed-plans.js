const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith("#")) continue;
    const [key, ...rest] = line.split("=");
    if (!key) continue;
    const value = rest.join("=");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnv();

const { Plan } = require("../src/models/Plan");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI.");
  }

  await mongoose.connect(uri);

  const plans = [
    {
      name: "Starter",
      price: 999,
      interval: "monthly",
      planType: "starter",
      maxLeads: 500,
      featureLimits: {
        ebooks: 1,
        landingPage: true,
        payments: true,
        autoDelivery: true,
        adminPanel: true,
        followUps: false,
        invoicePdf: false,
        analytics: false,
        whiteLabel: false,
        customDomain: false,
        revenueReports: false,
        prioritySupport: false,
      },
    },
    {
      name: "Pro",
      price: 1999,
      interval: "monthly",
      planType: "growth",
      maxLeads: 2000,
      featureLimits: {
        ebooks: 3,
        landingPage: true,
        payments: true,
        autoDelivery: true,
        adminPanel: true,
        followUps: true,
        invoicePdf: true,
        analytics: true,
        whiteLabel: true,
        customDomain: false,
        revenueReports: false,
        prioritySupport: false,
      },
    },
    {
      name: "Agency",
      price: 4999,
      interval: "monthly",
      planType: "enterprise",
      maxLeads: 1000000,
      featureLimits: {
        ebooks: -1,
        landingPage: true,
        payments: true,
        autoDelivery: true,
        adminPanel: true,
        followUps: true,
        invoicePdf: true,
        analytics: true,
        whiteLabel: true,
        customDomain: true,
        revenueReports: true,
        prioritySupport: true,
      },
    },
  ];

  for (const plan of plans) {
    const existing = await Plan.findOne({ name: plan.name });
    if (existing) {
      await Plan.findByIdAndUpdate(existing._id, plan, { new: true });
      console.log(`Updated plan: ${plan.name}`);
    } else {
      await Plan.create(plan);
      console.log(`Created plan: ${plan.name}`);
    }
  }

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
