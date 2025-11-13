// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CharityConnect {
    address public admin;

    struct Donor {
        address donorAddress;
        string aadhaar;
        string email;
        bool approved;
    }

    mapping(address => Donor) public donors;
    mapping(address => bool) public approvedDonors;

    event DonorRegistered(address donor, string aadhaar, string email);
    event DonorApproved(address donor);
    event DonorRejected(address donor);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can do this");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerDonor(string memory _aadhaar, string memory _email) public {
        require(donors[msg.sender].donorAddress == address(0), "Already registered");
        donors[msg.sender] = Donor(msg.sender, _aadhaar, _email, false);
        emit DonorRegistered(msg.sender, _aadhaar, _email);
    }

    function approveDonor(address _donor) public onlyAdmin {
        require(donors[_donor].donorAddress != address(0), "Donor not found");
        donors[_donor].approved = true;
        approvedDonors[_donor] = true;
        emit DonorApproved(_donor);
    }

    function rejectDonor(address _donor) public onlyAdmin {
        require(donors[_donor].donorAddress != address(0), "Donor not found");
        donors[_donor].approved = false;
        approvedDonors[_donor] = false;
        emit DonorRejected(_donor);
    }

    function isDonorApproved(address _donor) public view returns (bool) {
        return approvedDonors[_donor];
    }
}
