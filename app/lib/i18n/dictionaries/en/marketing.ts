import { APP_NAME } from "@/app/lib/brand";

export const marketing = {
  meta: {
    title: "Keep your receipts. Understand your spending.",
    description:
      "Organize everyday receipts, review what you bought, and see where your money goes.",
  },
  nav: {
    label: "Account",
  },
  actions: {
    createAccount: "Create account",
    signIn: "Sign in",
    openApp: "Open the app",
  },
  hero: {
    title: "Keep your receipts. Understand your spending.",
    description:
      "Save a photo of a receipt, keep the purchase details, and see where your money goes.",
  },
  overview: {
    title: "Your receipts, in one place",
    description: `${APP_NAME} helps you keep track of everyday spending. Save the receipt from the supermarket, the pharmacy, or the gas station, then look back at what you bought and how much you spent.`,
    points: {
      organize: {
        title: "Organize your receipts",
        description:
          "Each purchase stays with its store, date, and total, instead of getting lost with the paper.",
      },
      habits: {
        title: "Understand your habits",
        description:
          "Once receipts are saved, it is easier to see how your spending repeats.",
      },
      everyday: {
        title: "Follow everyday expenses",
        description:
          "Review purchases as they come in and keep a clear sense of where your money goes.",
      },
    },
  },
  howItWorks: {
    title: "How it works",
    description: "Three steps from a paper receipt to a clear view of your spending.",
    steps: {
      capture: {
        title: "Upload or photograph a receipt",
        description: "Add a photo or a file from your phone or computer.",
      },
      organize: {
        title: "Let the application extract and organize the information",
        description:
          "The store, date, items, and totals are ready for you to review.",
      },
      review: {
        title: "Review your purchases and understand your spending",
        description: "Look through your history and see how expenses add up.",
      },
    },
  },
  features: {
    title: "What you can do",
    description: `These capabilities are already part of ${APP_NAME}.`,
    items: {
      scanning: {
        title: "AI-powered receipt scanning",
        description: "A photo or a file is enough for the application to read the receipt.",
      },
      extraction: {
        title: "Automatic information extraction",
        description: "Store, date, items, and totals are filled in for you to review.",
      },
      categories: {
        title: "Expense categorization",
        description: "Group purchases so similar expenses stay together.",
      },
      history: {
        title: "Receipt history",
        description: "Find earlier receipts and open them again when you need them.",
      },
      analytics: {
        title: "Spending analytics",
        description: "See totals by day and by category.",
      },
      mobile: {
        title: "Mobile-friendly experience",
        description: "Upload and review receipts from a phone, tablet, or computer.",
      },
    },
  },
  preview: {
    title: "A receipt, reviewed",
    caption:
      "After a receipt is read, you can check the store, the items, and the total before saving it.",
    imageAlt:
      "Receipt review screen showing a bakery receipt, its line items, and the extracted total.",
  },
  cta: {
    title: "Start organizing your receipts",
    description: "Create an account and keep the next receipt you get.",
    signedInTitle: "Your receipts are waiting",
    signedInDescription: "Open the app and continue where you left off.",
  },
};
