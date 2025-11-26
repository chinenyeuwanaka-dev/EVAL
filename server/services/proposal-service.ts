import { storage } from "../storage";
import type { InsertProposal, InsertArgument, InsertVote } from "@shared/schema";

export class ProposalService {
  async createProposal(proposalData: InsertProposal) {
    return storage.createProposal(proposalData);
  }

  async getProposal(id: number) {
    return storage.getProposal(id);
  }

  async getAllProposals(status?: string) {
    return storage.getAllProposals(status);
  }

  async getProposalsWithStats() {
    return storage.getProposalsWithStats();
  }

  async updateProposalStatus(id: number, status: string) {
    return storage.updateProposalStatus(id, status);
  }

  async createArgument(argumentData: InsertArgument) {
    return storage.createArgument(argumentData);
  }

  async getArgumentsByProposal(proposalId: number) {
    return storage.getArgumentsByProposal(proposalId);
  }

  async createVote(voteData: InsertVote) {
    return storage.createVote(voteData);
  }

  async getConsensusMeter(proposalId: number) {
    return storage.getConsensusMeter(proposalId);
  }
}

export const proposalService = new ProposalService();
