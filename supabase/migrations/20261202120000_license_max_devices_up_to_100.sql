-- The Mac-seat checkout sells any count from 1 to 100 Macs per license
-- (lib/pricing/mac-seats.ts MAX_LICENSE_MACS, MAX_LICENSE_DEVICES in the
-- stripe-license-email webhook). The old check only allowed the fixed packs
-- (1, 2, 3, 5, 10, 15, 20), so the pending license row for any other count
-- failed to insert and the buyer never got a key.
alter table public.macwall_licenses
  drop constraint if exists macwall_licenses_max_devices_check;

alter table public.macwall_licenses
  add constraint macwall_licenses_max_devices_check
  check (max_devices between 1 and 100);
