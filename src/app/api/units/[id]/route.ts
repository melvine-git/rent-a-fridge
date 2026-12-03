import { NextRequest, NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { getSessionAdmin } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getSessionAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const db = await readDb();
  
  const unit = db.units.find(u => u.id === id);
  if (!unit) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }
  
  // Get unit's booking history
  const bookingHistory = db.bookings
    .filter(b => b.unitId === id)
    .map(b => {
      const customer = db.customers.find(c => c.id === b.customerId);
      return { ...b, customer };
    })
    .filter(b => b.customer)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  
  // Get current booking details if on hire
  let currentBooking = null;
  if (unit.currentBookingId) {
    const booking = db.bookings.find(b => b.id === unit.currentBookingId);
    if (booking) {
      const customer = db.customers.find(c => c.id === booking.customerId);
      currentBooking = { ...booking, customer };
    }
  }
  
  return NextResponse.json({
    unit,
    bookingHistory,
    currentBooking,
  });
}
