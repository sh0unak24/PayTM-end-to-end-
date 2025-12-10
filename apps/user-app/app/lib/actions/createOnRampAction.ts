"use server"
import { getServerSession } from "next-auth";
import { authOptions } from "../auth";
import prisma from "@repo/db/client"

export async function createOnRampTransaction(provider : string , amount : number) {
    try{
        const session = await getServerSession(authOptions)

        if(!session?.user || !session.user?.id){
            return {
                message : "Unauthenticated user , please sign in"
            }
        }

        const token = Math.random().toString();
        await prisma.onRampTransaction.create({
            data : {
                provider : provider,
                amount : amount*100,
                token : token,
                status : "Processing",
                startTime : new Date(),
                userId : Number(session.user.id)
            }
        })

        return {
            message : "Done"
        }
    }
    catch(error){
        console.error(error);
        return {
            error : error
        }
    }
}