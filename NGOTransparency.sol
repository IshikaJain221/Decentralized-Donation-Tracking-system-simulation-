// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract NGOTransparency {
    struct NGO {
        address wallet;
        string name;
        uint verificationNumber;
        bool verified;
        bool exists;
        mapping(string => uint) spending; // e.g. "food" => 1 ether
    }

    mapping(address => NGO) public ngos;
    address[] public ngoList;

    uint[] public validNumbers = [1234, 5678];
    uint[] public invalidNumbers = [9988, 22];

    // --- Register NGO ---
    function registerNGO(string memory _name, uint _number) public {
        require(!ngos[msg.sender].exists, "Already registered");

        bool isValid = false;

        // check if number is valid
        for (uint i = 0; i < validNumbers.length; i++) {
            if (_number == validNumbers[i]) {
                isValid = true;
                break;
            }
        }

        // reject if invalid
        require(isValid, "❌ Invalid NGO verification number");

        // register
        NGO storage newNGO = ngos[msg.sender];
        newNGO.wallet = msg.sender;
        newNGO.name = _name;
        newNGO.verificationNumber = _number;
        newNGO.exists = true;
        newNGO.verified = true;

        ngoList.push(msg.sender);
    }

    // --- NGO records spending (only verified NGOs) ---
    function recordSpending(string memory category, uint amountEther) public {
        require(ngos[msg.sender].verified, "You are not a verified NGO");
        ngos[msg.sender].spending[category] = amountEther;
    }

    // --- View NGO spending (transparent for all donors) ---
    function getSpending(address ngoAddr, string memory category) public view returns (uint) {
        return ngos[ngoAddr].spending[category];
    }

    // --- Get all verified NGOs ---
    function getAllNGOs() public view returns (address[] memory) {
        return ngoList;
    }
}
