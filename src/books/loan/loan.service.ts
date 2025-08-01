import { Injectable } from "@nestjs/common";
// import { CreateLoanDto } from './dto/create-loan.dto';
// import { UpdateLoanDto } from './dto/update-loan.dto';
import { Prisma } from "prisma/generated/prisma";
import { DatabaseService } from "src/database/database.service";
import { SmartCachingService } from "src/smart-caching/smart-caching.service";

@Injectable()
export class LoanService {
  constructor(
    private databaseService: DatabaseService,
    private cache: SmartCachingService,
  ) {}

  create(createLoanDto: Prisma.LoansCreateInput) {
    try {
      this.databaseService.loans.create({
        data: createLoanDto,
      });
    } catch (error) {
    }
  }

  async findAll() {
    return await this.cache.cacheAside(
      "loans:all",
      () =>
        this.databaseService.loans.findMany({
          include: {
            bookCopy: {
              select: {
                id: true,
                book: {
                  select: {
                    title: true,
                    ISBN: true,
                  },
                },
              },
            },
          },
        }),
    );
  }

  async findOne(id: number) {
    return await this.cache.cacheAside(
      `loan:${id}`,
      () =>
        this.databaseService.loans.findUnique({
          where: { id },
          include: {
            bookCopy: {
              select: {
                id: true,
                book: {
                  select: {
                    title: true,
                    ISBN: true,
                  },
                },
              },
            },
          },
        }),
    );
  }

  async update(id: number, updateLoanDto: Prisma.LoansUpdateInput) {
    return await this.cache.writeThrough(
      `loan:update:${id}`,
      updateLoanDto,
      (data) => this.databaseService.loans.update({ where: { id }, data }),
      300, // Cache for 5 minutes
    );
  }

  async remove(id: number) {
    await this.databaseService.loans.delete({ where: { id } });
    await this.cache.invalidate(`loan:update:${id}`);
    return `This action removes a #${id} loan`;
  }
}
