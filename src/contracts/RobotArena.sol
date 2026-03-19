// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts@4.9.0/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts@4.9.0/access/Ownable.sol";

contract RobotArena is ERC721, Ownable {

    uint private _tokenIdCounter;

    struct Robot {
        string name;
        uint hp;
        uint maxHp;
        uint attack;
        uint defense;
        uint speed;
        uint level;
        uint xp;
        bool exists;
    }

    mapping(uint => Robot) public robots;

    mapping(address => uint) public playerToken;
    address[] public players;

    struct Challenge {
        address challenger;
        uint stake;
        bool pending;
    }

    mapping(address => Challenge) public pendingChallenges;

    struct Listing {
        address seller;
        uint tokenId;
        uint price;
        bool active;
    }

    mapping(uint => Listing) public listings;
    uint[] public activeListingIds;

    uint public constant CREATE_PRICE = 0.01 ether;
    uint public constant TRAIN_PRICE = 0.005 ether;
    uint public constant FIGHT_PRICE = 0.01 ether;
    uint public constant COMMISSION = 10;
    uint public constant MARKET_COMMISSION = 5;
    uint public constant XP_PER_WIN = 100;
    uint public constant XP_TO_LEVEL_UP = 300;

    event RobotCreated(address indexed player, uint tokenId, string name);
    event RobotTrained(address indexed player, uint stat);
    event CombatResult(address indexed winner, address indexed loser, uint rounds);
    event LevelUp(address indexed player, uint newLevel);
    event ChallengeIssued(address indexed challenger, address indexed opponent, uint stake);
    event RobotListed(address indexed seller, uint tokenId, uint price);
    event RobotDelisted(address indexed seller, uint tokenId);
    event RobotSold(address indexed seller, address indexed buyer, uint tokenId, uint price);

    modifier hasRobot() {
        require(robots[playerToken[msg.sender]].exists, "You don't have a robot");
        _;
    }

    constructor() ERC721("RobotArena", "ROBOT") {
        _tokenIdCounter = 1;
        _transferOwnership(msg.sender);
    }

    function createRobot(string memory _name) public payable {
        require(!robots[playerToken[msg.sender]].exists, "You already have a robot");
        require(msg.value >= CREATE_PRICE, "Not enough ETH");
        require(bytes(_name).length > 0, "Name cannot be empty");

        uint tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _mint(msg.sender, tokenId);

        robots[tokenId] = Robot({
            name: _name,
            hp: 100,
            maxHp: 100,
            attack: 20,
            defense: 10,
            speed: 15,
            level: 1,
            xp: 0,
            exists: true
        });

        playerToken[msg.sender] = tokenId;
        _addPlayer(msg.sender);
        emit RobotCreated(msg.sender, tokenId, _name);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(robots[tokenId].exists, "Robot does not exist");
        
        string memory robotName = robots[tokenId].name;
        string memory imageUrl = string(abi.encodePacked(
            "https://api.dicebear.com/7.x/bottts/png?seed=",
            robotName
        ));
        
        string memory json = string(abi.encodePacked(
            '{"name":"', robotName,
            '","description":"A RobotArena robot","image":"',
            imageUrl, '"}'
        ));
        
        return string(abi.encodePacked(
            "data:application/json;utf8,",
            json
        ));
    }

    function trainRobot(uint stat) public payable hasRobot {
        require(msg.value >= TRAIN_PRICE, "Not enough ETH");
        require(stat <= 3, "Invalid stat");

        Robot storage m = robots[playerToken[msg.sender]];

        if (stat == 0) {
            m.maxHp += 10;
            m.hp = m.maxHp;
        } else if (stat == 1) {
            m.attack += 5;
        } else if (stat == 2) {
            m.defense += 5;
        } else {
            m.speed += 5;
        }

        emit RobotTrained(msg.sender, stat);
    }

    function challengeFight(address opponent) public payable hasRobot {
        require(msg.value >= FIGHT_PRICE, "Not enough ETH");
        require(opponent != msg.sender, "Can't fight yourself");
        require(robots[playerToken[opponent]].exists, "Opponent has no robot");
        require(!pendingChallenges[opponent].pending, "Opponent already challenged");
        require(!pendingChallenges[msg.sender].pending, "You already have a pending challenge");

        pendingChallenges[opponent] = Challenge({
            challenger: msg.sender,
            stake: msg.value,
            pending: true
        });

        emit ChallengeIssued(msg.sender, opponent, msg.value);
    }

    function _resolveFight(address playerA, address playerB) internal returns (address, uint) {
        Robot storage a = robots[playerToken[playerA]];
        Robot storage b = robots[playerToken[playerB]];

        uint hpA = a.maxHp;
        uint hpB = b.maxHp;
        uint rounds = 0;
        uint maxRounds = 50;

        while (hpA > 0 && hpB > 0 && rounds < maxRounds) {
            uint rand = uint(keccak256(abi.encodePacked(
                block.timestamp, block.prevrandao, rounds, playerA
            ))) % (a.speed + b.speed);

            if (rand < a.speed) {
                uint dmg = (a.attack * 100) / (100 + b.defense);
                if (dmg == 0) dmg = 1;
                if (dmg >= hpB) hpB = 0;
                else hpB -= dmg;
            } else {
                uint dmg = (b.attack * 100) / (100 + a.defense);
                if (dmg == 0) dmg = 1;
                if (dmg >= hpA) hpA = 0;
                else hpA -= dmg;    
            }
            rounds++;
        }

        return (hpA > hpB ? playerA : playerB, rounds);
    }

    function acceptFight(address challenger) public payable hasRobot {
        require(pendingChallenges[msg.sender].pending == true, "No pending challenge");
        require(pendingChallenges[msg.sender].challenger == challenger, "Wrong challenger");

        pendingChallenges[msg.sender].pending = false;

        uint totalPot = pendingChallenges[msg.sender].stake * 2;
        (address winner, uint rounds) = _resolveFight(challenger, msg.sender);
        address loser = winner == challenger ? msg.sender : challenger;

        uint winnerPrize = (totalPot * 90) / 100;

        (bool success, ) = payable(winner).call{value: winnerPrize}("");
        require(success, "Transfer failed");

        robots[playerToken[winner]].xp += XP_PER_WIN;
        emit CombatResult(winner, loser, rounds);
        _checkLevelUp(winner);
    }

    function cancelChallenge(address opponent) public hasRobot {
        require(pendingChallenges[opponent].pending == true, "No pending challenge");
        require(
            msg.sender == opponent || msg.sender == pendingChallenges[opponent].challenger,
            "Not authorized"
        );
        pendingChallenges[opponent].pending = false;
        (bool success, ) = payable(pendingChallenges[opponent].challenger).call{value: pendingChallenges[opponent].stake}("");
        require(success, "Transfer failed");
    }

    function _checkLevelUp(address player) internal {
        Robot storage m = robots[playerToken[player]];
        if (m.xp >= m.level * XP_TO_LEVEL_UP) {
            m.level += 1;
            m.maxHp += 15;
            m.hp = m.maxHp;
            m.attack += 3;
            m.defense += 3;
            m.speed += 3;
            emit LevelUp(player, m.level);
        }
    }

    function listRobot(uint price) public hasRobot {
        require(price > 0, "Price must be > 0");
        uint tokenId = playerToken[msg.sender];
        require(!listings[tokenId].active, "Already listed");
        require(!pendingChallenges[msg.sender].pending, "Cancel pending challenge first");

        approve(address(this), tokenId);

        listings[tokenId] = Listing({
            seller: msg.sender,
            tokenId: tokenId,
            price: price,
            active: true
        });

        activeListingIds.push(tokenId);
        emit RobotListed(msg.sender, tokenId, price);
    }

    function delistRobot() public hasRobot {
        uint tokenId = playerToken[msg.sender];
        require(listings[tokenId].active, "Not listed");
        require(listings[tokenId].seller == msg.sender, "Not your listing");

        listings[tokenId].active = false;
        _removeFromActiveListings(tokenId);

        emit RobotDelisted(msg.sender, tokenId);
    }

    function buyRobot(uint tokenId) public payable {
        Listing storage listing = listings[tokenId];
        require(listing.active, "Not for sale");
        require(msg.value >= listing.price, "Not enough ETH");
        require(listing.seller != msg.sender, "Can't buy your own robot");

        address seller = listing.seller;
        uint price = listing.price;

        listing.active = false;
        _removeFromActiveListings(tokenId);

        uint buyerOldToken = playerToken[msg.sender];
        if (robots[buyerOldToken].exists) {
            robots[buyerOldToken].exists = false;
            _burn(buyerOldToken);
        }

        playerToken[seller] = 0;

        _transfer(seller, msg.sender, tokenId);
        playerToken[msg.sender] = tokenId;
        _addPlayer(msg.sender);

        uint commission = (price * MARKET_COMMISSION) / 100;
        uint sellerAmount = price - commission;

        (bool success, ) = payable(seller).call{value: sellerAmount}("");
        require(success, "Transfer to seller failed");

        emit RobotSold(seller, msg.sender, tokenId, price);
    }

    function getActiveListings() public view returns (uint[] memory) {
        return activeListingIds;
    }

    function getListing(uint tokenId) public view returns (Listing memory) {
        return listings[tokenId];
    }

    function _removeFromActiveListings(uint tokenId) internal {
        for (uint i = 0; i < activeListingIds.length; i++) {
            if (activeListingIds[i] == tokenId) {
                activeListingIds[i] = activeListingIds[activeListingIds.length - 1];
                activeListingIds.pop();
                break;
            }
        }
    }

    function _addPlayer(address player) internal {
        for (uint i = 0; i < players.length; i++) {
            if (players[i] == player) return;
        }
        players.push(player);
    }

    function getRobot(address player) public view returns (Robot memory) {
        uint tokenId = playerToken[player];
        require(robots[tokenId].exists, "No robot found");
        return robots[tokenId];
    }

    function getTokenId(address player) public view returns (uint) {
        return playerToken[player];
    }

    function getPlayers() public view returns (address[] memory) {
        return players;
    }

    function withdraw() public onlyOwner {
        (bool success, ) = payable(owner()).call{value: address(this).balance}("");
        require(success, "Transfer failed");
    }

    function getBalance() public view returns (uint) {
        return address(this).balance;
    }
}
