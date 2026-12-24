import { createHash } from "node:crypto";
import { getProductReviews } from "@/lib/api/imports/reviews";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const data = await getProductReviews();

    const { data: productsList, error: productsListError } = await supabaseAdmin
      .from("products")
      .select("id, dummyjson_id");

    if (productsListError) {
      throw new Error(`Failed to fetch products: ${productsListError.message}`);
    }

    let imported = 0;
    let skipped = 0;

    await Promise.all(
      data.map(async (item) => {
        const product = productsList.find((p) => p.dummyjson_id === item.id);

        if (!product?.id) {
          throw new Error(`Product not found: DummyJSON ID ${item.id}`);
        }

        const reviews = item.reviews.map((review) => {
          if (!review.reviewerName?.trim()) {
            throw new Error("Review is missing reviewer name");
          }

          if (!review.reviewerEmail?.trim()) {
            throw new Error("Review is missing reviewer email");
          }

          if (
            review.rating === undefined ||
            review.rating < 1 ||
            review.rating > 5
          ) {
            throw new Error(`Invalid rating for product ${item.id}`);
          }

          if (!review.comment?.trim()) {
            throw new Error("Review is missing comment");
          }

          const fingerprint = createHash("sha256")
            .update(
              [
                product.id,
                review.reviewerEmail.trim().toLowerCase(),
                review.date ?? "",
                review.rating,
                review.comment.trim(),
              ].join("|"),
            )
            .digest("hex");

          return {
            product_id: product.id,
            source: "dummyjson",
            user_id: null,
            reviewer_name: review.reviewerName,
            reviewer_email: review.reviewerEmail,
            rating: review.rating,
            comment: review.comment,
            review_date: review.date ?? null,
            import_fingerprint: fingerprint,
          };
        });

        if (reviews.length === 0) {
          return;
        }

        const fingerprints = reviews.map((review) => review.import_fingerprint);

        const { data: existingReviews, error: existingError } =
          await supabaseAdmin
            .from("reviews")
            .select("import_fingerprint")
            .eq("source", "dummyjson")
            .in("import_fingerprint", fingerprints);

        if (existingError) {
          throw new Error(
            `Failed to check existing reviews: ${existingError.message}`,
          );
        }

        const existingFingerprints = new Set(
          existingReviews.map((review) => review.import_fingerprint),
        );

        const newReviews = reviews.filter(
          (review) => !existingFingerprints.has(review.import_fingerprint),
        );

        skipped += reviews.length - newReviews.length;

        if (newReviews.length === 0) {
          return;
        }

        const { error } = await supabaseAdmin
          .from("reviews")
          .insert(newReviews);

        if (error) {
          throw new Error(
            `Failed to import reviews for product ${item.id}: ${error.message}`,
          );
        }

        imported += newReviews.length;
      }),
    );

    return NextResponse.json(
      {
        message: "Product reviews imported successfully",
        products: data.length,
        imported,
        skipped,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Internal server error:", error);

    return NextResponse.json(
      {
        error: "Failed to import product reviews",
        details:
          error instanceof Error
            ? error.message
            : "Unknown internal server error",
      },
      { status: 500 },
    );
  }
}
