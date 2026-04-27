// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "hardhat/console.sol";

/**
 * @title Election
 * @dev A smart contract to manage a simple, secure, and transparent election process.
 * This contract follows the specifications of the "Blockchain and AI-Powered Smart Voting System" document.
 */
contract Election {
    // --- State Variables ---

    // The address of the contract owner/administrator.
    address public owner;

    // A struct to hold information about each candidate.
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    // A struct to hold information about each voter.
    struct Voter {
        bool authorized; // Simulates successful Aadhaar/biometric check
        bool voted;
        uint256 vote; // Candidate ID the voter voted for
    }

    // A mapping from candidate ID to the Candidate struct.
    mapping(uint256 => Candidate) public candidates;
    // A counter for the total number of candidates.
    uint256 public candidatesCount;

    // A mapping from a voter's address to the Voter struct.
    mapping(address => Voter) public voters;

    // Enum to manage the state of the election.
    enum State {
        NotStarted,
        Running,
        Ended
    }
    // The current state of the election.
    State public state;

    // --- Events ---

    // Event emitted when a vote is successfully cast.
    event Voted(uint256 indexed candidateId);

    // --- Modifiers ---

    // Modifier to restrict a function's access to only the contract owner.
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can perform this action.");
        _;
    }

    // Modifier to ensure a function can only be called when the election is in a specific state.
    modifier inState(State _state) {
        require(state == _state, "The election is not in the required state.");
        _;
    }

    // --- Constructor ---

    /**
     * @dev Sets the contract deployer as the owner and initializes the election state.
     */
    constructor() {
        owner = msg.sender;
        state = State.NotStarted;
    }

    // --- Owner-only Functions (Admin Panel) ---

    /**
     * @dev Adds a new candidate to the election.
     * Can only be called by the owner before the election has started.
     * @param _name The name of the candidate.
     */
    function addCandidate(string memory _name) public onlyOwner inState(State.NotStarted) {
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, 0);
    }

    /**
     * @dev Authorizes a voter's address, allowing them to cast a vote.
     * This simulates the off-chain verification process (Aadhaar, facial recognition).
     * Can only be called by the owner.
     * @param _voter The address of the voter to authorize.
     */
    function authorize(address _voter) public onlyOwner {
        voters[_voter].authorized = true;
    }

    /**
     * @dev Starts the election.
     * Can only be called by the owner.
     */
    function startElection() public onlyOwner inState(State.NotStarted) {
        state = State.Running;
    }

    /**
     * @dev Ends the election.
     * Can only be called by the owner.
     */
    function endElection() public onlyOwner inState(State.Running) {
        state = State.Ended;
    }

    // --- Public Functions (Voter Interaction) ---

    /**
     * @dev Allows an authorized voter to cast their vote for a specific candidate.
     * Enforces the "One Voter - One Vote" policy.
     * @param _candidateId The ID of the candidate to vote for.
     */
    function vote(uint256 _candidateId) public inState(State.Running) {
        // Check if the voter is authorized
        require(voters[msg.sender].authorized, "You are not authorized to vote.");
        // Check if the voter has already voted
        require(!voters[msg.sender].voted, "You have already cast your vote.");
        // Check if the candidate ID is valid
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate ID.");

        // Record the vote
        voters[msg.sender].voted = true;
        voters[msg.sender].vote = _candidateId;
        candidates[_candidateId].voteCount++;

        // Emit the Voted event
        emit Voted(_candidateId);
    }

    // --- View Functions (Data Retrieval) ---

    /**
     * @dev Returns an array of all candidates.
     * Useful for the frontend to display the list of candidates.
     * @return An array of Candidate structs.
     */
    function getAllCandidates() public view returns (Candidate[] memory) {
        Candidate[] memory allCandidates = new Candidate[](candidatesCount);
        for (uint i = 0; i < candidatesCount; i++) {
            allCandidates[i] = candidates[i + 1];
        }
        return allCandidates;
    }
}
