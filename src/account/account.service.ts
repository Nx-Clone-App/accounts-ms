import { Injectable, OnModuleInit } from '@nestjs/common';
import { CreateAccountDto } from './dto/create-account.dto';
import { PrismaClient } from '../../generated/prisma';
import { RpcException } from '@nestjs/microservices';
import { generate } from 'random-words';

@Injectable()
export class AccountService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async create(createAccountDto: CreateAccountDto) {
    const user = await this.user.findUnique({ where: { id: createAccountDto.userId } })
    if (!user) {
      throw new RpcException('User not found');
    }
    const { dni } = user
    const lastFourDniDigits = dni.toString().slice(-4);
    console.log(lastFourDniDigits);
    
    const now = new Date(Date.now());
    const dateHourMinute = now.getDate().toString() + now.getHours().toString() + now.getMinutes().toString();


    const accountCbu = Number('0000' + dateHourMinute + lastFourDniDigits);

    const randomWords = generate(3);

    const accountAlias = randomWords[0] + '.' + randomWords[1] + '.' + randomWords[2]

    console.log(accountAlias);
    

    this.account.create({data: {
      userId: createAccountDto.userId,
      accountCbu,
      accountAlias: accountAlias,
    }})

    return {
      status: 'ACCOUNT_CREATED',
      message: 'Account created succesfully',
    }
  }
}
