import { NextResponse } from "next/server";
import { google } from "googleapis";

export const dynamic = "force-dynamic";
const SHEET_NAME = "Employee";

async function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!email || !key) throw new Error("Missing Google credentials in .env");

  const auth = new google.auth.JWT({
    email,
    key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

// ==========================================
// 1. GET: ডেটা পড়া
// ==========================================
export async function GET() {
  try {
    const sheetId = process.env.GOOGLE_SHEET_ID;
    if (!sheetId) throw new Error("Missing GOOGLE_SHEET_ID in .env");

    const sheets = await getSheetsClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A2:I`, 
    });

    const rows = res.data.values || [];
    
    // কলামের ক্রম: id, name, position, company, phone, email, website, photo, services
    const data = rows.map((row) => ({
      id: row[0] || "",
      name: row[1] || "",
      position: row[2] || "",
      company: row[3] || "",
      phone: row[4] || "",
      email: row[5] || "",
      website: row[6] || "",
      photo: row[7] || "",
      services: row[8] || "",
    }));

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

// ==========================================
// 2. POST: নতুন ডেটা যোগ (অটো ১, ২, ৩ আইডি)
// ==========================================
export async function POST(req: Request) {
  try {
    const sheetId = process.env.GOOGLE_SHEET_ID;
    if (!sheetId) throw new Error("Missing GOOGLE_SHEET_ID in .env");

    const body = await req.json();
    const sheets = await getSheetsClient();

    // ১. সব আইডি পড়া
    const getRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A:A`,
    });

    const rows = getRes.data.values || [];
    let maxId = 0;

    // ২. সবচেয়ে বড় আইডি বের করা (যদিও মাঝখানে ডিলিট হয়ে ফাঁকা থাকে)
    // i = 1 থেকে শুরু, কারণ 0 হলো হেডার (id)
    for (let i = 1; i < rows.length; i++) {
      const currentId = parseInt(rows[i][0], 10);
      if (!isNaN(currentId) && currentId > maxId) {
        maxId = currentId;
      }
    }

    const nextId = (maxId + 1).toString(); // যেমন: ১, ২, ৩...

    // ৩. নতুন ডেটা অ্যাপেন্ড করা
    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A2:I`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[
          nextId,                   // A: ID
          body.name || "",          // B: Name
          body.position || "",      // C: Position
          body.company || "",       // D: Company
          body.phone || "",         // E: Phone
          body.email || "",         // F: Email
          body.website || "",       // G: Website
          body.photo || "",         // H: Photo
          body.services || "",      // I: Services
        ]],
      },
    });

    return NextResponse.json({ ok: true, message: "Employee added successfully!" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

// ==========================================
// 3. PUT: ডেটা আপডেট
// ==========================================
export async function PUT(req: Request) {
  try {
    const sheetId = process.env.GOOGLE_SHEET_ID;
    if (!sheetId) throw new Error("Missing GOOGLE_SHEET_ID in .env");

    const body = await req.json();
    if (!body.id) throw new Error("Employee ID is required for update");

    const sheets = await getSheetsClient();

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A:A`,
    });

    const rows = res.data.values || [];
    let rowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === body.id) {
        rowIndex = i + 1; 
        break;
      }
    }

    if (rowIndex === -1) throw new Error("Employee not found");

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A${rowIndex}:I${rowIndex}`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [[
          body.id,
          body.name || "",
          body.position || "",
          body.company || "",
          body.phone || "",
          body.email || "",
          body.website || "",
          body.photo || "",
          body.services || "",
        ]],
      },
    });

    return NextResponse.json({ ok: true, message: "Employee updated successfully!" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

// ==========================================
// 4. DELETE: ডেটা ডিলিট
// ==========================================
export async function DELETE(req: Request) {
  try {
    const sheetId = process.env.GOOGLE_SHEET_ID;
    if (!sheetId) throw new Error("Missing GOOGLE_SHEET_ID in .env");

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) throw new Error("Employee ID is required for deletion");

    const sheets = await getSheetsClient();

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `${SHEET_NAME}!A:A`,
    });

    const rows = res.data.values || [];
    let rowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === id) {
        rowIndex = i; 
        break;
      }
    }

    if (rowIndex === -1) throw new Error("Employee not found");

    const spreadsheetInfo = await sheets.spreadsheets.get({ spreadsheetId: sheetId });
    const sheet = spreadsheetInfo.data.sheets?.find(
      (s) => s.properties?.title === SHEET_NAME
    );
    const tabId = sheet?.properties?.sheetId;

    if (tabId === undefined || tabId === null) throw new Error("Sheet Tab not found");

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: sheetId,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId: tabId,
                dimension: "ROWS",
                startIndex: rowIndex,
                endIndex: rowIndex + 1,
              },
            },
          },
        ],
      },
    });

    return NextResponse.json({ ok: true, message: "Employee deleted successfully!" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}