create schema if not exists extensions;

alter extension btree_gist set schema extensions;
alter extension pgcrypto set schema extensions;