import { NextRequest, NextResponse } from "next/server";
import { processingStatus } from "../../route";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ documentId: string }> }
) {
  const { documentId } = await params;

  const status = processingStatus.get(documentId);

  if (!status) {
    return NextResponse.json(
      {
        status: "completed",
        progress: 100,
        fileName: "Dokumen.pdf",
        fileSize: "N/A",
      },
      { status: 200 }
    );
  }

  return NextResponse.json(status);
}
