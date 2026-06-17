-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 18 Jun 2026 pada 00.08
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `simadik_db`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `tracking_code` varchar(20) NOT NULL,
  `category` varchar(50) NOT NULL,
  `school` varchar(100) NOT NULL,
  `content` text NOT NULL,
  `photo_path` varchar(255) DEFAULT NULL,
  `status` enum('pending','verified','process','done','rejected') DEFAULT 'pending',
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `is_anonymous` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data untuk tabel `reports`
--

INSERT INTO `reports` (`id`, `user_id`, `tracking_code`, `category`, `school`, `content`, `photo_path`, `status`, `priority`, `is_anonymous`, `created_at`) VALUES
(1, 3, 'SDK-8EDBA7', 'Perundungan / Bullying', 'SMA77', 'Jadi ini ada bullying di sekolah kita', NULL, 'rejected', 'medium', 0, '2026-06-09 11:37:44'),
(2, 3, 'SDK-92D2E2', 'Pelecehan Seksual', 'SMA77', 'Terjadi pelecehan sesuai', 'uploads/laporan_6a2a83e92ce75.jpg', 'done', 'medium', 0, '2026-06-11 09:46:17'),
(3, 3, 'SDK-4D25DE', 'Pungutan Liar (Pungli)', 'SMA77', 'sdsada', 'uploads/laporan_6a2ba784d23aa.jpg', 'verified', 'medium', 0, '2026-06-12 06:30:28'),
(4, 4, 'SDK-39F255', 'Pungutan Liar (Pungli)', 'SDN 27 Bengkulu', 'ada pungli', 'uploads/laporan_6a2bdf239efdf.jpg', 'rejected', 'medium', 1, '2026-06-12 10:27:47');

-- --------------------------------------------------------

--
-- Struktur dari tabel `responses`
--

CREATE TABLE `responses` (
  `id` int(11) NOT NULL,
  `report_id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `response_text` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data untuk tabel `responses`
--

INSERT INTO `responses` (`id`, `report_id`, `admin_id`, `response_text`, `created_at`) VALUES
(1, 2, 1, 'Tunggu\n', '2026-06-11 10:01:37'),
(2, 3, 1, 'sasas', '2026-06-12 06:31:50'),
(3, 4, 1, 'tidak jelas\n', '2026-06-12 10:30:48'),
(4, 3, 1, 'Mohon Tunggu', '2026-06-12 10:31:00'),
(5, 2, 1, 'Beres', '2026-06-12 10:31:12'),
(6, 1, 1, 'Tidak Jelas', '2026-06-12 10:31:23');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `gender` enum('Laki-laki','Perempuan') DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `gender`, `created_at`) VALUES
(1, 'Administrator SIMADIK', 'admin@simadik.id', '$2y$10$xUzgYvjQZEEvrOCLgJLxiO8uYI.gBXOHt3zeRQWywHaXAXPfLogam', 'admin', 'Laki-laki', '2026-06-09 07:09:09'),
(2, 'User Testing', 'user@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Perempuan', '2026-06-09 07:09:09'),
(3, 'akmalzaidan', 'akmalzaidan@gmail.com', '$2y$10$5iP4ZuqXcOAkzxDnSQ6vq.f6jyChEe8vtHQ8jjB/SH2uhdOy59LPy', 'user', 'Laki-laki', '2026-06-09 11:36:49'),
(4, 'Zaidan', 'akmal@gmail.com', '$2y$10$LXaTih6YePvEB9lDEQ3XK.eIZpfyVGxD4dWSB2H4rOiHtOYGCP4HC', 'user', 'Laki-laki', '2026-06-12 10:25:14');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tracking_code` (`tracking_code`),
  ADD KEY `user_id` (`user_id`);

--
-- Indeks untuk tabel `responses`
--
ALTER TABLE `responses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `report_id` (`report_id`),
  ADD KEY `admin_id` (`admin_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `responses`
--
ALTER TABLE `responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ketidakleluasaan untuk tabel `responses`
--
ALTER TABLE `responses`
  ADD CONSTRAINT `responses_ibfk_1` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `responses_ibfk_2` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
