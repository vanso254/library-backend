import { Test, TestingModule } from "@nestjs/testing";
import { MembersController } from "./members.controller";
import { MembersService } from "./members.service";
import { Prisma } from "prisma/generated/prisma";
import { DatabaseService } from "src/database/database.service";

describe("MembersController", () => {
  let controller: MembersController;

  const mockMembersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MembersController],
      providers: [
        {
          provide: MembersService,
          useValue: mockMembersService,
        },
      ],
    }).compile();

    controller = module.get<MembersController>(MembersController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create", () => {
    it("should create a member", async () => {
      const createMemberDto: Prisma.MemberCreateInput = {
        name: "Test Member",
        email: "test@example.com",
      };

      mockMembersService.create.mockResolvedValue(createMemberDto);

      expect(await controller.create(createMemberDto)).toEqual(createMemberDto);
      expect(mockMembersService.create).toHaveBeenCalledWith(createMemberDto);
    });

    it("should throw an error if creation fails", async () => {
      const createMemberDto: Prisma.MemberCreateInput = {
        name: "Test Member",
        email: "test@example.com",
      };
      mockMembersService.create.mockRejectedValue(new Error("Creation failed"));

      await expect(controller.create(createMemberDto)).rejects.toThrow(
        "Creation failed",
      );
    });
  });

  describe("findAll", () => {
    it("should return an array of members", async () => {
      const members = [
        { id: 1, name: "Member One", email: "member1@example.com" },
        { id: 2, name: "Member Two", email: "member2@example.com" },
      ];

      mockMembersService.findAll.mockResolvedValue(members);

      expect(await controller.findAll()).toEqual(members);
      expect(mockMembersService.findAll).toHaveBeenCalled();
    });
  });

  describe("findOne", () => {
    it("should return a member by id", async () => {
      const member = {
        id: 1,
        name: "Member One",
        email: "member1@example.com",
      };

      mockMembersService.findOne.mockResolvedValue(member);

      expect(await controller.findOne("1")).toEqual(member);
      expect(mockMembersService.findOne).toHaveBeenCalledWith(1);
    });
  });
  describe("update", () => {
    it("should update a member", async () => {
      const updateMemberDto: Prisma.MemberUpdateInput = {
        name: "Updated Member",
      };
      const updatedMember = { id: 1, ...updateMemberDto };

      mockMembersService.update.mockResolvedValue(updatedMember);

      expect(
        await controller.update("1", updateMemberDto),
      ).toEqual(updatedMember);
      expect(mockMembersService.update).toHaveBeenCalledWith(
        1,
        updateMemberDto,
      );
    });
  });
  describe("remove", () => {
    it("should remove a member", async () => {
      const memberId = "1";
      mockMembersService.remove.mockResolvedValue({ id: +memberId });

      expect(await controller.remove(memberId)).toEqual({ id: 1 });
      expect(mockMembersService.remove).toHaveBeenCalledWith(1);
    });
  });
});
