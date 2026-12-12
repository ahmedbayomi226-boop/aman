alter table users add column if not exists email_verified boolean not null default false;
alter table users add column if not exists verify_token text;
alter table users add column if not exists verify_expires timestamptz;
alter table users add column if not exists reset_token text;
alter table users add column if not exists reset_expires timestamptz;
update users set email_verified = true where is_admin = true;
create index if not exists users_reset_idx on users(reset_token);
create index if not exists users_verify_idx on users(verify_token);
