<?php
/**
 * Setup Test Script
 * Visit: http://localhost/roomme2/test_setup.php
 * This will check if everything is configured correctly
 */

echo "<h1>RoomMe Setup Verification</h1>";
echo "<style>body{font-family:Arial;max-width:800px;margin:50px auto;padding:20px;} .ok{color:green;} .error{color:red;} .warning{color:orange;} li{margin:10px 0;}</style>";
echo "<ul>";

// Test 1: PHP Version
echo "<li>";
if (version_compare(PHP_VERSION, '8.0.0') >= 0) {
    echo "<span class='ok'>✓</span> PHP Version: " . PHP_VERSION . " (OK)";
} else {
    echo "<span class='error'>✗</span> PHP Version: " . PHP_VERSION . " (Need PHP 8.0+)";
}
echo "</li>";

// Test 2: Database Connection
echo "<li>";
try {
    require_once 'config/db.php';
    $db = getDB();
    echo "<span class='ok'>✓</span> Database Connection: OK";
} catch (Exception $e) {
    echo "<span class='error'>✗</span> Database Connection: FAILED - " . $e->getMessage();
}
echo "</li>";

// Test 3: Database Exists
echo "<li>";
try {
    $db = getDB();
    $stmt = $db->query("SELECT DATABASE()");
    $result = $stmt->fetch();
    if ($result && $result['DATABASE()'] === 'roomme') {
        echo "<span class='ok'>✓</span> Database 'roomme' selected: OK";
    } else {
        echo "<span class='error'>✗</span> Database 'roomme' not selected";
    }
} catch (Exception $e) {
    echo "<span class='error'>✗</span> Cannot check database: " . $e->getMessage();
}
echo "</li>";

// Test 4: Tables Exist
echo "<li>";
try {
    $db = getDB();
    $tables = ['users', 'profiles', 'connection_requests'];
    $allExist = true;
    foreach ($tables as $table) {
        $stmt = $db->query("SHOW TABLES LIKE '$table'");
        if (!$stmt->fetch()) {
            $allExist = false;
            break;
        }
    }
    if ($allExist) {
        echo "<span class='ok'>✓</span> All tables exist: OK";
    } else {
        echo "<span class='error'>✗</span> Tables missing. Please run schema.sql";
    }
} catch (Exception $e) {
    echo "<span class='error'>✗</span> Cannot check tables: " . $e->getMessage();
}
echo "</li>";

// Test 5: Test Users
echo "<li>";
try {
    $db = getDB();
    $stmt = $db->query("SELECT COUNT(*) as count FROM users");
    $result = $stmt->fetch();
    $count = $result['count'];
    if ($count > 0) {
        echo "<span class='ok'>✓</span> Users in database: $count (OK)";
    } else {
        echo "<span class='warning'>⚠</span> No users found. Run seed_data.php to add test users";
    }
} catch (Exception $e) {
    echo "<span class='error'>✗</span> Cannot check users: " . $e->getMessage();
}
echo "</li>";

// Test 6: Test Profiles
echo "<li>";
try {
    $db = getDB();
    $stmt = $db->query("SELECT COUNT(*) as count FROM profiles");
    $result = $stmt->fetch();
    $count = $result['count'];
    if ($count > 0) {
        echo "<span class='ok'>✓</span> Profiles in database: $count (OK)";
    } else {
        echo "<span class='warning'>⚠</span> No profiles found. Run seed_data.php";
    }
} catch (Exception $e) {
    echo "<span class='error'>✗</span> Cannot check profiles: " . $e->getMessage();
}
echo "</li>";

// Test 7: Composer Vendor
echo "<li>";
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    echo "<span class='ok'>✓</span> Composer dependencies installed (vendor folder exists)";
} else {
    echo "<span class='error'>✗</span> Composer dependencies missing. Run: composer install";
}
echo "</li>";

// Test 8: PHPMailer
echo "<li>";
if (file_exists(__DIR__ . '/vendor/phpmailer/phpmailer/src/PHPMailer.php')) {
    echo "<span class='ok'>✓</span> PHPMailer installed: OK";
} else {
    echo "<span class='warning'>⚠</span> PHPMailer not found. Run: composer install";
}
echo "</li>";

// Test 9: Config Files
echo "<li>";
$configFiles = [
    'config/db.php' => 'Database config',
    'config/mail.php' => 'Email config',
    'middleware/auth.php' => 'Auth middleware'
];
$allConfigOk = true;
foreach ($configFiles as $file => $name) {
    if (!file_exists(__DIR__ . '/' . $file)) {
        echo "<span class='error'>✗</span> Missing: $file";
        $allConfigOk = false;
    }
}
if ($allConfigOk) {
    echo "<span class='ok'>✓</span> All config files exist: OK";
}
echo "</li>";

echo "</ul>";

echo "<h2>Next Steps:</h2>";
echo "<ol>";
echo "<li>If any errors (red ✗), fix them first</li>";
echo "<li>If warnings (orange ⚠), run seed_data.php: <a href='seed_data.php'>seed_data.php</a></li>";
echo "<li>Test the website: <a href='index.html'>Go to Homepage</a></li>";
echo "</ol>";

echo "<h2>Test Accounts (after running seed_data.php):</h2>";
echo "<ul>";
echo "<li>Email: suresh@example.com | Password: password</li>";
echo "<li>Email: rina@example.com | Password: password</li>";
echo "<li>Email: amit@example.com | Password: password</li>";
echo "<li>Email: sita@example.com | Password: password</li>";
echo "</ul>";

