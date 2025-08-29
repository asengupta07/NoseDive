// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Test, console2} from "forge-std/Test.sol";
import {NoseDiveID} from "../src/NoseDiveID.sol";

contract NoseDiveIDTest is Test {
    NoseDiveID public noseDiveID;

    address public alice = makeAddr("alice");
    address public bob = makeAddr("bob");
    address public charlie = makeAddr("charlie");

    event Transfer(
        address indexed from,
        address indexed to,
        uint256 indexed tokenId
    );
    event Approval(
        address indexed owner,
        address indexed approved,
        uint256 indexed tokenId
    );
    event ApprovalForAll(
        address indexed owner,
        address indexed operator,
        bool approved
    );

    function setUp() public {
        noseDiveID = new NoseDiveID();
        vm.label(address(noseDiveID), "NoseDiveID");
        vm.label(alice, "Alice");
        vm.label(bob, "Bob");
        vm.label(charlie, "Charlie");
    }

    // ============ Constructor Tests ============
    function test_Constructor() public {
        assertEq(noseDiveID.name(), "NoseDive ID");
        assertEq(noseDiveID.symbol(), "NDID");
        assertEq(noseDiveID.nextTokenId(), 1);
    }

    // ============ Minting Tests ============
    function test_MintValidUsername() public {
        vm.startPrank(alice);

        uint256 tokenId = noseDiveID.mint("alice");

        assertEq(tokenId, 1);
        assertEq(noseDiveID.ownerOf(tokenId), alice);
        assertEq(noseDiveID.balanceOf(alice), 1);
        assertEq(noseDiveID.addressToUsername(alice), "alice");
        assertEq(noseDiveID.usernameToTokenId("alice"), tokenId);
        assertEq(noseDiveID.labelOf(alice), "alice.nd.avax");
        assertEq(noseDiveID.nextTokenId(), 2);

        vm.stopPrank();
    }

    function test_MintMultipleUsers() public {
        vm.startPrank(alice);
        uint256 aliceTokenId = noseDiveID.mint("alice");
        vm.stopPrank();

        vm.startPrank(bob);
        uint256 bobTokenId = noseDiveID.mint("bob");
        vm.stopPrank();

        assertEq(aliceTokenId, 1);
        assertEq(bobTokenId, 2);
        assertEq(noseDiveID.ownerOf(aliceTokenId), alice);
        assertEq(noseDiveID.ownerOf(bobTokenId), bob);
        assertEq(noseDiveID.nextTokenId(), 3);
    }

    function test_MintWithHyphens() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice-123");

        assertEq(tokenId, 1);
        assertEq(noseDiveID.addressToUsername(alice), "alice-123");
        assertEq(noseDiveID.labelOf(alice), "alice-123.nd.avax");
        vm.stopPrank();
    }

    function test_MintWithNumbers() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice123");

        assertEq(tokenId, 1);
        assertEq(noseDiveID.addressToUsername(alice), "alice123");
        assertEq(noseDiveID.labelOf(alice), "alice123.nd.avax");
        vm.stopPrank();
    }

    // ============ Validation Tests ============
    function test_RevertMintEmptyUsername() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("");
        vm.stopPrank();
    }

    function test_RevertMintTooLongUsername() public {
        vm.startPrank(alice);
        string memory longUsername = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"; // 33 characters
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint(longUsername);
        vm.stopPrank();
    }

    function test_RevertMintUsernameStartingWithHyphen() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("-alice");
        vm.stopPrank();
    }

    function test_RevertMintUsernameEndingWithHyphen() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("alice-");
        vm.stopPrank();
    }

    function test_RevertMintUsernameWithInvalidCharacters() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("alice@123");
        vm.stopPrank();
    }

    function test_RevertMintUsernameWithUppercase() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("Alice");
        vm.stopPrank();
    }

    function test_RevertMintUsernameWithSpaces() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.InvalidUsername.selector);
        noseDiveID.mint("alice 123");
        vm.stopPrank();
    }

    // ============ Duplicate Tests ============
    function test_RevertMintDuplicateUsername() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        vm.stopPrank();

        vm.startPrank(bob);
        vm.expectRevert(NoseDiveID.UsernameTaken.selector);
        noseDiveID.mint("alice");
        vm.stopPrank();
    }

    function test_RevertMintSecondUsernameForSameAddress() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");

        vm.expectRevert(NoseDiveID.AlreadyHasUsername.selector);
        noseDiveID.mint("alice2");
        vm.stopPrank();
    }

    // ============ Burning Tests ============
    function test_BurnUsername() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");

        noseDiveID.burn();

        assertEq(noseDiveID.balanceOf(alice), 0);
        assertEq(noseDiveID.usernameToTokenId("alice"), 0);
        assertEq(bytes(noseDiveID.addressToUsername(alice)).length, 0);
        assertEq(noseDiveID.labelOf(alice), "");
        vm.stopPrank();
    }

    function test_RevertBurnWithoutUsername() public {
        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.NonexistentToken.selector);
        noseDiveID.burn();
        vm.stopPrank();
    }

    function test_CanMintAfterBurn() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        noseDiveID.burn();

        uint256 newTokenId = noseDiveID.mint("alice2");
        assertEq(newTokenId, 2);
        assertEq(noseDiveID.ownerOf(newTokenId), alice);
        assertEq(noseDiveID.addressToUsername(alice), "alice2");
        vm.stopPrank();
    }

    function test_UsernameAvailableAfterBurn() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        noseDiveID.burn();
        vm.stopPrank();

        vm.startPrank(bob);
        uint256 tokenId = noseDiveID.mint("alice");
        assertEq(tokenId, 2);
        assertEq(noseDiveID.ownerOf(tokenId), bob);
        vm.stopPrank();
    }

    // ============ View Function Tests ============
    function test_OwnerOfUsername() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        vm.stopPrank();

        assertEq(noseDiveID.ownerOfUsername("alice"), alice);
        assertEq(noseDiveID.ownerOfUsername("nonexistent"), address(0));
    }

    function test_LabelOf() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        vm.stopPrank();

        assertEq(noseDiveID.labelOf(alice), "alice.nd.avax");
        assertEq(noseDiveID.labelOf(bob), "");
    }

    function test_TokenURI() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");
        vm.stopPrank();

        string memory uri = noseDiveID.tokenURI(tokenId);
        assertTrue(bytes(uri).length > 0);
        assertTrue(bytes(uri).length > 0);
    }

    function test_RevertTokenURINonexistent() public {
        vm.expectRevert(NoseDiveID.NonexistentToken.selector);
        noseDiveID.tokenURI(999);
    }

    // ============ SBT Behavior Tests ============
    function test_RevertTransfer() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");
        vm.stopPrank();

        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.NonTransferable.selector);
        noseDiveID.transferFrom(alice, bob, tokenId);
        vm.stopPrank();
    }

    function test_RevertSafeTransfer() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");
        vm.stopPrank();

        vm.startPrank(alice);
        vm.expectRevert(NoseDiveID.NonTransferable.selector);
        noseDiveID.safeTransferFrom(alice, bob, tokenId);
        vm.stopPrank();
    }

    function test_RevertApprove() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");

        vm.expectRevert(NoseDiveID.NonTransferable.selector);
        noseDiveID.approve(bob, tokenId);
        vm.stopPrank();
    }

    function test_RevertSetApprovalForAll() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");

        vm.expectRevert(NoseDiveID.NonTransferable.selector);
        noseDiveID.setApprovalForAll(bob, true);
        vm.stopPrank();
    }

    function test_GetApprovedAlwaysReturnsZero() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice");
        vm.stopPrank();

        assertEq(noseDiveID.getApproved(tokenId), address(0));
    }

    function test_IsApprovedForAllAlwaysReturnsFalse() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");
        vm.stopPrank();

        assertFalse(noseDiveID.isApprovedForAll(alice, bob));
        assertFalse(noseDiveID.isApprovedForAll(alice, address(0)));
    }

    // ============ Edge Cases ============
    function test_MintSingleCharacterUsername() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("a");

        assertEq(tokenId, 1);
        assertEq(noseDiveID.addressToUsername(alice), "a");
        assertEq(noseDiveID.labelOf(alice), "a.nd.avax");
        vm.stopPrank();
    }

    function test_MintMaxLengthUsername() public {
        vm.startPrank(alice);
        string memory maxUsername = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"; // 32 characters
        uint256 tokenId = noseDiveID.mint(maxUsername);

        assertEq(tokenId, 1);
        assertEq(noseDiveID.addressToUsername(alice), maxUsername);
        assertEq(
            noseDiveID.labelOf(alice),
            string(abi.encodePacked(maxUsername, ".nd.avax"))
        );
        vm.stopPrank();
    }

    function test_MintUsernameWithMultipleHyphens() public {
        vm.startPrank(alice);
        uint256 tokenId = noseDiveID.mint("alice--123");

        assertEq(tokenId, 1);
        assertEq(noseDiveID.addressToUsername(alice), "alice--123");
        vm.stopPrank();
    }

    // ============ Event Tests ============
    function test_MintEmitsTransferEvent() public {
        vm.startPrank(alice);

        vm.expectEmit(true, true, true, true);
        emit Transfer(address(0), alice, 1);
        noseDiveID.mint("alice");

        vm.stopPrank();
    }

    function test_BurnEmitsTransferEvent() public {
        vm.startPrank(alice);
        noseDiveID.mint("alice");

        vm.expectEmit(true, true, true, true);
        emit Transfer(alice, address(0), 1);
        noseDiveID.burn();

        vm.stopPrank();
    }

    // ============ Integration Tests ============
    function test_CompleteUserLifecycle() public {
        // Alice mints
        vm.startPrank(alice);
        uint256 aliceTokenId = noseDiveID.mint("alice");
        assertEq(aliceTokenId, 1);
        assertEq(noseDiveID.labelOf(alice), "alice.nd.avax");
        vm.stopPrank();

        // Bob mints
        vm.startPrank(bob);
        uint256 bobTokenId = noseDiveID.mint("bob");
        assertEq(bobTokenId, 2);
        assertEq(noseDiveID.labelOf(bob), "bob.nd.avax");
        vm.stopPrank();

        // Charlie mints
        vm.startPrank(charlie);
        uint256 charlieTokenId = noseDiveID.mint("charlie");
        assertEq(charlieTokenId, 3);
        assertEq(noseDiveID.labelOf(charlie), "charlie.nd.avax");
        vm.stopPrank();

        // Alice burns
        vm.startPrank(alice);
        noseDiveID.burn();
        vm.stopPrank();

        // Bob takes Alice's old username
        vm.startPrank(bob);
        noseDiveID.burn(); // Burn bob's current username
        uint256 newBobTokenId = noseDiveID.mint("alice");
        assertEq(newBobTokenId, 4);
        assertEq(noseDiveID.labelOf(bob), "alice.nd.avax");
        vm.stopPrank();

        // Verify final state
        assertEq(noseDiveID.nextTokenId(), 5);
        assertEq(noseDiveID.ownerOfUsername("alice"), bob);
        assertEq(noseDiveID.ownerOfUsername("charlie"), charlie);
    }
}
