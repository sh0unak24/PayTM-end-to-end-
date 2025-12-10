"use server"
import prisma from "@repo/db/client"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth";

export const p2pTransfer = async (to : string , amount : number) => {
    const session =  await getServerSession(authOptions);
    const from = session.user?.id;
    if(!session.user){
        return {
            message : "Please log in"
        }
    }

    const toUser = await prisma.user.findFirst({
        where : {
            number : to
        }
    })
    if(!toUser){
        return {
            message : "Receiver user not found"
        }
    }

    await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT * FROM "Balance" WHERE "userId" = ${Number(from)} FOR UPDATE`;
        const fromBalance = await tx.balance.findFirst({
            where : {
                userId : Number(from)
            }
        })
        if(!fromBalance || fromBalance.amount < amount){
            return {
                message : "User balance not found or insufficient"
            }
        }

        await tx.balance.update({
            where : {
                userId : Number(from)
            } , 
            data : {
                amount : {
                    decrement : amount
                }
            }
        })

        await tx.balance.update({
            where : {
                userId : toUser.id
            } , 
            data : {
                amount : {
                    increment : amount
                }
            }
        })

        await tx.p2pTransfer.create({
            data : {
                amount : amount ,
                timestamp: new Date(),
                fromUserId: Number(from),  
                toUserId: toUser.id,
            }
        })

        return {
            message : "P2P transfer completed"
        }

    })

    
}