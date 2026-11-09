-- Complain if script is sourced in psql, rather than via CREATE EXTENSION
\echo Use "CREATE EXTENSION pg_uuidv7" to load this file. \quit

CREATE OR REPLACE FUNCTION uuidv7() 
RETURNS uuid AS $$
DECLARE
    unix_ts_ms bytea;
    uuid_bytes bytea;
BEGIN
    -- 1. Extract 48-bit current Unix timestamp in milliseconds
    unix_ts_ms := substring(int8send(floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint) FROM 3 FOR 6);
    
    -- 2. Combine with 10 random bytes
    uuid_bytes := unix_ts_ms || gen_random_bytes(10);
    
    -- 3. Set version to 7 (0111) in byte 6
    uuid_bytes := set_byte(uuid_bytes, 6, (get_byte(uuid_bytes, 6) & 15) | 112);
    
    -- 4. Set variant to RFC 4122 (10xx) in byte 8
    uuid_bytes := set_byte(uuid_bytes, 8, (get_byte(uuid_bytes, 8) & 63) | 128);
    
    RETURN encode(uuid_bytes, 'hex')::uuid;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Alias for compatibility
CREATE OR REPLACE FUNCTION uuid_generate_v7() 
RETURNS uuid AS $$
BEGIN
    RETURN uuidv7();
END;
$$ LANGUAGE plpgsql VOLATILE;

