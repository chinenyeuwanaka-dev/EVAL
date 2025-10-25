import { storage } from "./storage";

async function seedDatabase() {
  console.log("Starting database seed...");

  try {
    // Check if sources already exist
    const existingSources = await storage.getFeedbackSources();
    
    if (existingSources.length === 0) {
      console.log("Creating default feedback sources...");
      
      await storage.createFeedbackSource({
        name: "Web Form",
        type: "web_form",
        active: 1,
        config: { url: "/feedback" },
      });

      await storage.createFeedbackSource({
        name: "SMS",
        type: "sms",
        active: 1,
        config: { phoneNumber: "+64211234567" },
      });

      await storage.createFeedbackSource({
        name: "WhatsApp",
        type: "whatsapp",
        active: 1,
        config: { phoneNumber: "+64211234567" },
      });

      await storage.createFeedbackSource({
        name: "Social Media",
        type: "social_media",
        active: 1,
        config: { platforms: ["Twitter", "Facebook"] },
      });

      console.log("✓ Created 4 default feedback sources");
    } else {
      console.log(`✓ Found ${existingSources.length} existing feedback sources`);
    }

    console.log("Database seed completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

// Run seed if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { seedDatabase };
