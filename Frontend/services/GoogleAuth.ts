import { GoogleSignin, isSuccessResponse } from "@react-native-google-signin/google-signin"
import { logEvent, logError } from "./AppLogger";


GoogleSignin.configure({
  webClientId: "420607026160-828mbkqpv6l1gktu30hpt4224bq8pbkg.apps.googleusercontent.com"
});


export function IsSignedIn() : boolean {
    return (GoogleSignin.hasPreviousSignIn() && GoogleSignin.getCurrentUser() !== null);

}

export async function SignIn() : Promise<boolean> {
    
    logEvent("google.signin");

    try {

        await GoogleSignin.hasPlayServices();
        
        const Res = await GoogleSignin.signIn();

        return isSuccessResponse(Res);

          
    } catch ( error ) {
        logError("Google sign-in or Drive request failed:", error);

        return false;
    }
}

export async function CheckTokenValidity(Token : string) : Promise<boolean> {

    logEvent("check.token.validity");

    try {

        const Res = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(Token)}` );
        
        if (!Res.ok) throw new Error(await Res.text());

        const Data = await Res.json();

        return Number(Data.expires_in) > 0;
        

    } catch (error) {

        logError("Token validity check", error);

        return false;

    }
}
