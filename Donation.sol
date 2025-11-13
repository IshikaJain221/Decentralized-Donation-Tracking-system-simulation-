// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DonationPlatform {
    struct Donor {
        string aadhaar;
        string email;
        address wallet;
        bool isApproved;
        bool exists;
    }

    struct NGO {
        string name;
        string description;
        address payable wallet;
    }

    mapping(address => Donor) public donors;
    NGO[] public ngos;
    address public admin;

    constructor() {
        admin = msg.sender;

        // Add sample NGOs
        ngos.push(NGO("Helping Hands", "Education & Health", payable(0x1111111111111111111111111111111111111111)));
        ngos.push(NGO("Food for All", "Food distribution", payable(0x2222222222222222222222222222222222222222)));
        ngos.push(NGO("Shelter & Care", "Housing assistance", payable(0x3333333333333333333333333333333333333333)));
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Not authorized");
        _;
    }

    function registerDonor(string memory aadhaar, string memory email) external {
        require(!donors[msg.sender].exists, "Already registered");
        donors[msg.sender] = Donor(aadhaar, email, msg.sender, false, true);
    }

    function approveDonor(address donorAddr) external onlyAdmin {
        require(donors[donorAddr].exists, "No such donor");
        donors[donorAddr].isApproved = true;
    }

    function donate(uint ngoIndex) external payable {
        require(donors[msg.sender].isApproved, "Not approved");
        require(ngoIndex < ngos.length, "Invalid NGO");
        require(msg.value > 0, "Zero donation");
        ngos[ngoIndex].wallet.transfer(msg.value);
    }

    function getNGOs() external view returns (NGO[] memory) {
        return ngos;
    }
}
