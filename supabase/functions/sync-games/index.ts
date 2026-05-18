/* Declaration: We Used NBA API in www.balldontlie.io */
import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"




const supabase_url = Deno.env.get("SUPABASE_URL")!
const supabase_key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
const balldontlie_key = Deno.env.get("BALLDONTLIE_API_KEY")!

const supabase = createClient(supabase_url, supabase_key)

function map_status(api_status: string) : string{
    if (api_status === "Final") {
        return "Finished"
    } else if (api_status === "" || api_status === null){
        return "Scheduled"
    } else {
        return "Living Now"
    }

}


function compute_time() {
        const dates: string[] = []
        const today = new Date()

        for (let i = 0; i < 4; i++){
            const target_day = new Date(today)
            target_day.setUTCDate(today.getUTCDate() + i) //get 0th 1st 2nd 3rd days
            const target_day_str = target_day.toISOString()

            let date_str = ""

            for (let j = 0; j < 10; j++){
                date_str = date_str + target_day_str[j]
            } // get first 10 chars

            dates.push(date_str)
        }
        return dates

    }


serve( async (_req) => {
    


    
})
