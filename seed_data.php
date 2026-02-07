<?php
/**
 * Seed Data Script
 * Run this via command line: php seed_data.php
 * Or via browser: http://localhost/roomme2/seed_data.php
 */

require_once 'config/db.php';

$db = getDB();

// Clear existing data (optional - uncomment if you want to reset)
// $db->exec("DELETE FROM connection_requests");
// $db->exec("DELETE FROM profiles");
// $db->exec("DELETE FROM users");

// Test users data
$users = [
    [
        'name' => 'Suresh P.',
        'email' => 'suresh@example.com',
        'password' => 'password',
        'role' => 'student'
    ],
    [
        'name' => 'Rina M.',
        'email' => 'rina@example.com',
        'password' => 'password',
        'role' => 'student'
    ],
    [
        'name' => 'Amit K.',
        'email' => 'amit@example.com',
        'password' => 'password',
        'role' => 'student'
    ],
    [
        'name' => 'Sita G.',
        'email' => 'sita@example.com',
        'password' => 'password',
        'role' => 'student'
    ]
];

// Profiles data
$profiles = [
    [
        'user_email' => 'suresh@example.com',
        'location' => 'Chabahil',
        'budget' => 5000,
        'bio' => 'BSc. CSIT student. I game a lot but respect quiet hours during exams.',
        'pet_friendly' => false,
        'smoke_free' => false,
        'very_clean' => true,
        'tags' => ['Gaming', 'Coding', 'Coffee']
    ],
    [
        'user_email' => 'rina@example.com',
        'location' => 'Chabahil',
        'budget' => 4500,
        'bio' => 'Marketing intern. I have a cat named Milo. Love movie nights!',
        'pet_friendly' => true,
        'smoke_free' => true,
        'very_clean' => true,
        'tags' => ['Movies', 'Cat Lover', 'Marketing']
    ],
    [
        'user_email' => 'amit@example.com',
        'location' => 'Chabahil',
        'budget' => 6000,
        'bio' => 'Musician and part-time DJ. High energy but very responsible with rent.',
        'pet_friendly' => false,
        'smoke_free' => false,
        'very_clean' => false,
        'tags' => ['Music', 'Gym', 'Travel']
    ],
    [
        'user_email' => 'sita@example.com',
        'location' => 'Chabahil',
        'budget' => 4000,
        'bio' => 'Graduate student. Loves reading and yoga. Need a peaceful environment.',
        'pet_friendly' => false,
        'smoke_free' => true,
        'very_clean' => true,
        'tags' => ['Yoga', 'Reading', 'Cooking']
    ]
];

try {
    $db->beginTransaction();
    
    // Insert users
    $userStmt = $db->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
    $userIdMap = [];
    
    foreach ($users as $user) {
        // Check if user already exists
        $checkStmt = $db->prepare("SELECT id FROM users WHERE email = ?");
        $checkStmt->execute([$user['email']]);
        $existing = $checkStmt->fetch();
        
        if ($existing) {
            echo "User {$user['email']} already exists, skipping...\n";
            $userIdMap[$user['email']] = $existing['id'];
            continue;
        }
        
        $hashedPassword = password_hash($user['password'], PASSWORD_DEFAULT);
        $userStmt->execute([$user['name'], $user['email'], $hashedPassword, $user['role']]);
        $userIdMap[$user['email']] = $db->lastInsertId();
        echo "Created user: {$user['name']} ({$user['email']})\n";
    }
    
    // Insert profiles
    $profileStmt = $db->prepare("
        INSERT INTO profiles (user_id, location, budget, bio, pet_friendly, smoke_free, very_clean, tags)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        location = VALUES(location),
        budget = VALUES(budget),
        bio = VALUES(bio),
        pet_friendly = VALUES(pet_friendly),
        smoke_free = VALUES(smoke_free),
        very_clean = VALUES(very_clean),
        tags = VALUES(tags)
    ");
    
    foreach ($profiles as $profile) {
        if (!isset($userIdMap[$profile['user_email']])) {
            echo "User {$profile['user_email']} not found, skipping profile...\n";
            continue;
        }
        
        $userId = $userIdMap[$profile['user_email']];
        $tagsJson = json_encode($profile['tags']);
        
        $profileStmt->execute([
            $userId,
            $profile['location'],
            $profile['budget'],
            $profile['bio'],
            $profile['pet_friendly'] ? 1 : 0,
            $profile['smoke_free'] ? 1 : 0,
            $profile['very_clean'] ? 1 : 0,
            $tagsJson
        ]);
        echo "Created/updated profile for: {$profile['user_email']}\n";
    }
    
    $db->commit();
    echo "\n✅ Seed data inserted successfully!\n";
    echo "Test users (password: 'password'):\n";
    foreach ($users as $user) {
        echo "  - {$user['email']}\n";
    }
    
} catch (Exception $e) {
    $db->rollBack();
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}

