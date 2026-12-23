import { Badge } from "@/components/ui/badge";
import {
  APPLICATION_STATUS_CLASS,
  APPLICATION_STATUS_LABEL,
  CONDITION_CLASS,
  CONDITION_LABEL,
  LISTING_STATUS_CLASS,
  LISTING_STATUS_LABEL,
  ORDER_STATUS_CLASS,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_CLASS,
  PAYMENT_STATUS_LABEL,
  type ApplicationStatus,
  type Condition,
  type ListingStatus,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The badge families of the marketplace lifecycle. Colours always come from the
 * token maps in `lib/types.ts`, so a status can never be a different colour on
 * two screens. See `.project/CONTRACT.md` §10.
 */

const BASE = "rounded-full border-0 ring-1 ring-inset";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(BASE, ORDER_STATUS_CLASS[status], className)}>
      {ORDER_STATUS_LABEL[status]}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(BASE, PAYMENT_STATUS_CLASS[status], className)}>
      {PAYMENT_STATUS_LABEL[status]}
    </Badge>
  );
}

export function ListingStatusBadge({
  status,
  className,
}: {
  status: ListingStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(BASE, LISTING_STATUS_CLASS[status], className)}>
      {LISTING_STATUS_LABEL[status]}
    </Badge>
  );
}

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(BASE, APPLICATION_STATUS_CLASS[status], className)}>
      {APPLICATION_STATUS_LABEL[status]}
    </Badge>
  );
}

export function ConditionBadge({
  condition,
  className,
}: {
  condition: Condition;
  className?: string;
}) {
  return (
    <Badge className={cn(BASE, CONDITION_CLASS[condition], className)}>
      {CONDITION_LABEL[condition]}
    </Badge>
  );
}
