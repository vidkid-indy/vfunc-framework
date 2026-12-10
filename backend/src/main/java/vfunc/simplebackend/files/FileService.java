// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.files;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import vfunc.simplebackend.api.ApiException;
import vfunc.simplebackend.auth.SessionUser;
import vfunc.simplebackend.common.Dates;
import vfunc.simplebackend.config.AppProperties;
import vfunc.simplebackend.config.SecurityConfig;

/**
 * File attachment service: enforces allow-list extensions, per-file byte limit, filename sanitization,
 * UUID-based storage keys, SHA-256 checksums, and owner/admin deletion rights.
 */
@Service
public class FileService {

    private static final Set<String> ALLOWED_EXT = Set.of(
        "pdf", "png", "jpg", "jpeg", "gif", "webp",
        "txt", "csv", "xlsx", "docx", "pptx", "zip"
    );

    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy/MM");
    private static final DateTimeFormatter TS = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    private final FileMapper mapper;
    private final FileStorage storage;
    private final long maxFileBytes;

    public FileService(FileMapper mapper, FileStorage storage, AppProperties properties) {
        this.mapper = mapper;
        this.storage = storage;
        this.maxFileBytes = properties.storage().maxFileBytes();
    }

    public record DownloadedFile(String originalName, String contentType, byte[] content) {
    }

    public Map<String, Object> upload(SessionUser user, MultipartFile file, String refType, String refId) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(400, "FILE_REQUIRED", "Choose a file to upload.");
        }
        if (file.getSize() > maxFileBytes) {
            throw new ApiException(413, "FILE_TOO_LARGE", "The file exceeds the maximum allowed size.");
        }
        String original = cleanName(file.getOriginalFilename());
        String ext = extensionOf(original);
        if (!ALLOWED_EXT.contains(ext)) {
            throw new ApiException(400, "BAD_FILE_TYPE", "This file extension is not allowed.");
        }
        String cleanRefType = cleanRef(refType, 30, "GENERAL");
        String cleanRefId = cleanRef(refId, 64, "");

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (Exception e) {
            throw new ApiException(400, "BAD_REQUEST", "Could not read the uploaded file.");
        }
        if (bytes.length == 0) {
            throw new ApiException(400, "FILE_REQUIRED", "The uploaded file is empty.");
        }
        if (bytes.length > maxFileBytes) {
            throw new ApiException(413, "FILE_TOO_LARGE", "The file exceeds the maximum allowed size.");
        }

        LocalDateTime now = LocalDateTime.now();
        String storedKey = now.format(YM) + "/" + UUID.randomUUID() + "." + ext;
        String contentType = safeContentType(file.getContentType());
        String sha256 = sha256Hex(bytes);

        storage.save(storedKey, bytes);

        FileMapper.FileRow row = new FileMapper.FileRow();
        row.setRefType(cleanRefType);
        row.setRefId(cleanRefId);
        row.setOriginalName(original);
        row.setStoredKey(storedKey);
        row.setContentType(contentType);
        row.setFileSize((long) bytes.length);
        row.setSha256(sha256);
        row.setUploaderId(user.id());
        row.setCreatedAt(now);
        mapper.insert(row);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("file_id", row.getFileId());
        out.put("ref_type", cleanRefType);
        out.put("ref_id", cleanRefId);
        out.put("original_name", original);
        out.put("content_type", contentType);
        out.put("file_size", (long) bytes.length);
        out.put("sha256", sha256);
        out.put("uploader_id", user.id());
        out.put("created_at", now.format(TS));
        return out;
    }

    public List<Map<String, Object>> list(String refType, String refId) {
        String rt = cleanRef(refType, 30, "");
        String ri = cleanRef(refId, 64, "");
        return mapper.list(rt, ri).stream().map(this::formatRow).toList();
    }

    public DownloadedFile download(long fileId) {
        Map<String, Object> row = mapper.findActive(fileId);
        if (row == null) {
            throw new ApiException(404, "NOT_FOUND", "File not found.");
        }
        String storedKey = String.valueOf(col(row, "stored_key", "storedKey"));
        byte[] content = storage.load(storedKey)
                .orElseThrow(() -> new ApiException(404, "NOT_FOUND", "File payload not found."));
        String name = String.valueOf(col(row, "original_name", "originalName"));
        Object rawType = col(row, "content_type", "contentType");
        String type = safeContentType(rawType == null ? null : String.valueOf(rawType));
        return new DownloadedFile(name, type, content);
    }

    public void delete(SessionUser user, long fileId) {
        Map<String, Object> row = mapper.findActive(fileId);
        if (row == null) {
            throw new ApiException(404, "NOT_FOUND", "File not found.");
        }
        String uploaderId = String.valueOf(col(row, "uploader_id", "uploaderId"));
        boolean isAdmin = user.roles().contains(SecurityConfig.ADMIN);
        if (!isAdmin && !user.id().equals(uploaderId)) {
            throw new ApiException(403, "FORBIDDEN", "Only the uploader or an administrator may delete this file.");
        }
        mapper.markDeleted(fileId);
        storage.delete(String.valueOf(col(row, "stored_key", "storedKey")));
    }

    private Map<String, Object> formatRow(Map<String, Object> row) {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("file_id", col(row, "file_id", "fileId"));
        out.put("ref_type", col(row, "ref_type", "refType"));
        out.put("ref_id", col(row, "ref_id", "refId"));
        out.put("original_name", col(row, "original_name", "originalName"));
        out.put("content_type", col(row, "content_type", "contentType"));
        out.put("file_size", col(row, "file_size", "fileSize"));
        out.put("sha256", col(row, "sha256", "sha256"));
        out.put("uploader_id", col(row, "uploader_id", "uploaderId"));
        Object created = col(row, "created_at", "createdAt");
        if (created instanceof LocalDateTime dt) {
            out.put("created_at", dt.format(TS));
        } else if (created instanceof java.sql.Timestamp ts) {
            out.put("created_at", ts.toLocalDateTime().format(TS));
        } else {
            out.put("created_at", created == null ? "" : String.valueOf(created));
        }
        return out;
    }

    private static Object col(Map<String, Object> row, String snake, String camel) {
        if (row.containsKey(snake)) {
            return row.get(snake);
        }
        if (row.containsKey(camel)) {
            return row.get(camel);
        }
        return row.get(snake.toUpperCase(Locale.ROOT));
    }

    static String cleanName(String raw) {
        if (raw == null) {
            return "file";
        }
        String name = raw.replace('\\', '/');
        int slash = name.lastIndexOf('/');
        if (slash >= 0) {
            name = name.substring(slash + 1);
        }
        name = name.replaceAll("[\\p{Cntrl}\"]", "").trim();
        if (name.length() > 200) {
            name = name.substring(name.length() - 200);
        }
        return name.isEmpty() ? "file" : name;
    }

    static String extensionOf(String name) {
        int dot = name.lastIndexOf('.');
        if (dot < 0 || dot == name.length() - 1) {
            return "";
        }
        return name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private static String cleanRef(String value, int maxLen, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String trimmed = value.trim();
        if (trimmed.length() > maxLen) {
            throw new ApiException(400, "TOO_LONG", "Reference identifier is too long.");
        }
        return trimmed;
    }

    private static String safeContentType(String raw) {
        if (raw == null || raw.isBlank() || raw.length() > 100 || raw.contains("\r") || raw.contains("\n")) {
            return "application/octet-stream";
        }
        return raw.trim();
    }

    private static String sha256Hex(byte[] data) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
