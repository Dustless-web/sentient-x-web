"use server";

import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function getKeywordSurveillance(keyword: string) {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");

  // We search for the keyword within the text or the keyword string itself
  const results = await prisma.scanResult.findMany({
    where: {
      userId: user.id,
      OR: [
        { text: { contains: keyword } },
        { keywords: { contains: keyword } }
      ]
    },
    orderBy: { createdAt: "asc" } // Get them in chronological order for the trend graph
  });

  // Format the data for a Line Chart
  const timeline = results.map(item => ({
    timestamp: item.createdAt.toLocaleDateString(),
    score: item.score * 100,
    text: item.text.substring(0, 50) + "..."
  }));

  return {
    count: results.length,
    averageScore: results.length > 0 
      ? (results.reduce((acc, curr) => acc + curr.score, 0) / results.length) * 100 
      : 0,
    timeline
  };
}