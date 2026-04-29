import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://geojtzdvfoffzkdtleuj.supabase.co";
const supabaseKey = "sb_publishable_NjBK-bMYKWgAHABvbnrpjg_T2KEzmeA";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
