const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Election Contract", function () {
  let Election;
  let election;
  let owner;
  let addr1;
  let addr2;
  let addrs;

  // Before each test, deploy a new instance of the contract
  beforeEach(async function () {
    Election = await ethers.getContractFactory("Election");
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();
    election = await Election.deploy();
    await election.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await election.owner()).to.equal(owner.address);
    });

    it("Should start in the 'NotStarted' state", async function () {
      expect(await election.state()).to.equal(0); // 0 corresponds to State.NotStarted
    });
  });

  describe("Admin Functions", function () {
    it("Should allow the owner to add a candidate", async function () {
      await election.connect(owner).addCandidate("Candidate 1");
      const candidate = await election.candidates(1);
      expect(candidate.name).to.equal("Candidate 1");
      expect(await election.candidatesCount()).to.equal(1);
    });

    it("Should not allow non-owners to add a candidate", async function () {
      await expect(
        election.connect(addr1).addCandidate("Candidate 1")
      ).to.be.revertedWith("Only the owner can perform this action.");
    });

    it("Should allow the owner to authorize a voter", async function () {
      await election.connect(owner).authorize(addr1.address);
      const voter = await election.voters(addr1.address);
      expect(voter.authorized).to.be.true;
    });

    it("Should allow the owner to start and end the election", async function () {
      await election.connect(owner).startElection();
      expect(await election.state()).to.equal(1); // Running

      await election.connect(owner).endElection();
      expect(await election.state()).to.equal(2); // Ended
    });
  });

  describe("Voting Logic", function () {
    beforeEach(async function () {
      await election.connect(owner).addCandidate("Candidate A");
      await election.connect(owner).addCandidate("Candidate B");
      await election.connect(owner).authorize(addr1.address);
      await election.connect(owner).authorize(addr2.address);
      await election.connect(owner).startElection();
    });

    it("Should allow an authorized voter to cast a vote", async function () {
      await election.connect(addr1).vote(1);
      const voter = await election.voters(addr1.address);
      const candidate = await election.candidates(1);

      expect(voter.voted).to.be.true;
      expect(voter.vote).to.equal(1);
      expect(candidate.voteCount).to.equal(1);
    });

    it("Should not allow an unauthorized voter to vote", async function () {
      await expect(election.connect(addrs[0]).vote(1)).to.be.revertedWith(
        "You are not authorized to vote."
      );
    });

    it("Should not allow a voter to vote twice", async function () {
      await election.connect(addr1).vote(1);
      await expect(election.connect(addr1).vote(2)).to.be.revertedWith(
        "You have already cast your vote."
      );
    });

    it("Should emit a Voted event", async function () {
        await expect(election.connect(addr1).vote(1))
            .to.emit(election, "Voted")
            .withArgs(1);
    });

    it("Should correctly tally votes", async function () {
        await election.connect(addr1).vote(2);
        await election.connect(addr2).vote(2);

        const candidate2 = await election.candidates(2);
        expect(candidate2.voteCount).to.equal(2);

        const candidate1 = await election.candidates(1);
        expect(candidate1.voteCount).to.equal(0);
    });
  });
});
