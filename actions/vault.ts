"use server";

import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

// 1. INGEST DATA
export async function saveToVault(scanData: any) {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");

  // Ensure keywords is always a string for SQLite storage
  const formattedKeywords = Array.isArray(scanData.keywords) 
    ? scanData.keywords.join(",") 
    : scanData.keywords || "General";

  const savedScan = await prisma.scanResult.create({
    data: {
      text: scanData.text,
      score: scanData.score,
      label: scanData.label,
      confidence: scanData.confidence,
      keywords: formattedKeywords,
      bank: scanData.bank || "Main Vault",
      userId: user.id,
    },
  });

  return savedScan;
}

// 2. FETCH DATA FOR DASHBOARD
export async function getVaultData() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");

  const data = await prisma.scanResult.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" }
  });

  return data;
}

// 3. DELETE SINGLE RECORD (Restored!)
export async function deleteScan(id: string) {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");

  const deleted = await prisma.scanResult.delete({
    where: {
      id: id,
      // Security measure: Ensure the user can only delete their own record
      userId: user.id, 
    },
  });

  return deleted;
}

// 4. THE NUKE: PERMANENTLY DELETE ALL DATA
export async function purgeVault() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");

  const deleted = await prisma.scanResult.deleteMany({
    where: {
      userId: user.id,
    },
  });

  return { success: true, count: deleted.count };
}