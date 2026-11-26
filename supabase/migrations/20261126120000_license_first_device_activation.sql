-- When a Mac first used each license. Unlink (macwall-license-verify
-- unlink_device) deletes the macwall_license_devices row, which was the only
-- record that a key had ever been on a Mac, so the admin's "Paid, no Mac yet"
-- counted a key that was activated and then unlinked as never activated.
-- unlink_device now stamps this before the slot goes; the admin reads it
-- next to the live slots.

alter table public.macwall_licenses
  add column if not exists first_device_activated_at timestamptz;

-- Keys on a Mac today: their oldest slot.
update public.macwall_licenses l
set first_device_activated_at = d.first_at
from (
  select license_key_hash, min(activated_at) as first_at
  from public.macwall_license_devices
  group by license_key_hash
) d
where l.first_device_activated_at is null
  and d.license_key_hash = encode(sha256(convert_to(upper(l.license_key), 'UTF8')), 'hex');
