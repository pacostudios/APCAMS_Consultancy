import Link from "next/link";
import { Video, MapPin } from "lucide-react";
import { clientWhen, formatAUD, formatDate, formatTime, staffWhen, zoneLabel } from "@/lib/format";
import type { BookingRow } from "../_lib/queries";
import { JoinMeetingButton, PaymentBadge, StatusBadge, Table, tdClass } from "./ui";

/**
 * `portal="staff"` links into the staff portal and hides admin-only columns (payment, staff, client profile).
 * `zone` shows times in that zone (the therapist's own) instead of business time.
 */
export default function BookingTable({ rows, showPayment = true, portal = "admin", zone }: {
  rows: BookingRow[];
  showPayment?: boolean;
  portal?: "admin" | "staff";
  zone?: string;
}) {
  const admin = portal === "admin";
  const payment = admin && showPayment;
  return (
    <Table head={["When", "Client", "Service", ...(admin ? ["Staff"] : []), "Status", ...(payment ? ["Payment", "Amount"] : []), ""]}>
      {rows.map((b) => (
        <tr key={b.id} className="hover:bg-slate-50">
          <td className={tdClass}>
            <div className="font-medium text-slate-900">{formatDate(b.startsAt, zone)}</div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              {formatTime(b.startsAt, zone)} {zoneLabel(zone)}
              {b.mode === "online" ? <Video size={12} aria-label="Online" /> : <MapPin size={12} aria-label="In person" />}
            </div>
            {clientWhen(b, undefined, zone) && <div className="mt-0.5 text-xs text-slate-400">Client: {clientWhen(b, undefined, zone)}</div>}
            {admin && staffWhen(b) && <div className="mt-0.5 text-xs text-slate-400">Therapist: {staffWhen(b)}</div>}
          </td>
          <td className={tdClass}>
            {admin ? (
              <Link href={`/dashboard/clients/${b.clientId}`} className="font-medium text-slate-900 hover:text-[#2B6F6F] hover:underline">
                {b.clientName}
              </Link>
            ) : (
              <span className="font-medium text-slate-900">{b.clientName}</span>
            )}
            <div className="text-xs text-slate-500">{b.clientPhone ?? b.clientEmail}</div>
          </td>
          <td className={tdClass}>{b.serviceName}</td>
          {admin && (
            <td className={tdClass}>
              {b.staffId ? (
                <Link href={`/dashboard/staff/${b.staffId}`} className="hover:text-[#2B6F6F] hover:underline">{b.staffName}</Link>
              ) : (
                <span className="text-slate-400">Unassigned</span>
              )}
            </td>
          )}
          <td className={tdClass}><StatusBadge status={b.status} /></td>
          {payment && (
            <>
              <td className={tdClass}><PaymentBadge status={b.paymentStatus} /></td>
              <td className={`${tdClass} tabular-nums`}>{formatAUD(b.priceCents)}</td>
            </>
          )}
          <td className={`${tdClass} text-right`}>
            <div className="flex items-center justify-end gap-3">
              <JoinMeetingButton booking={b} size="sm" />
              <Link href={`${admin ? "/dashboard" : "/staff"}/bookings/${b.id}`} className="text-sm font-medium text-[#2B6F6F] hover:underline">
                View
              </Link>
            </div>
          </td>
        </tr>
      ))}
    </Table>
  );
}
