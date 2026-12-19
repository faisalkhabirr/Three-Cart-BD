import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-problem";
import {
  assertSameOrigin,
  requireRequestPermission,
} from "@/modules/auth/guard";
import {
  deleteProduct,
  getProductAdmin,
  updateProduct,
} from "@/modules/catalog/service";
import { productUpdateSchema } from "@/modules/catalog/schemas";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireRequestPermission(request, "products.view");
    const { id } = await context.params;
    const product = await getProductAdmin(id);
    return NextResponse.json({ data: { product } });
  } catch (error) {
    return handleApiError(error, "/api/v1/admin/products/:id");
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const { user } = await requireRequestPermission(request, "products.manage");
    const { id } = await context.params;
    const body = productUpdateSchema.parse(await request.json());
    const product = await updateProduct(id, body, user);
    return NextResponse.json({ data: { product } });
  } catch (error) {
    return handleApiError(error, "/api/v1/admin/products/:id");
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const { user } = await requireRequestPermission(request, "products.manage");
    const { id } = await context.params;
    const result = await deleteProduct(id, user);
    return NextResponse.json({ data: { ok: true, mode: result.mode } });
  } catch (error) {
    return handleApiError(error, "/api/v1/admin/products/:id");
  }
}
