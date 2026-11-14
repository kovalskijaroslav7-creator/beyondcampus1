CREATE TABLE IF NOT EXISTS `student_passports` (
 `user_id` text PRIMARY KEY NOT NULL,
 `details` text NOT NULL,
 FOREIGN KEY (`user_id`) REFERENCES `profiles`(`user_id`) ON DELETE CASCADE
);
