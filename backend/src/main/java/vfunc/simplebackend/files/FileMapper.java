// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.files;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

/** MyBatis queries for tb_files (parameterized #{} binding only). */
@Mapper
public interface FileMapper {

    class FileRow {
        private Long fileId;
        private String refType;
        private String refId;
        private String originalName;
        private String storedKey;
        private String contentType;
        private Long fileSize;
        private String sha256;
        private String uploaderId;
        private LocalDateTime createdAt;

        public Long getFileId() { return fileId; }
        public void setFileId(Long fileId) { this.fileId = fileId; }
        public String getRefType() { return refType; }
        public void setRefType(String refType) { this.refType = refType; }
        public String getRefId() { return refId; }
        public void setRefId(String refId) { this.refId = refId; }
        public String getOriginalName() { return originalName; }
        public void setOriginalName(String originalName) { this.originalName = originalName; }
        public String getStoredKey() { return storedKey; }
        public void setStoredKey(String storedKey) { this.storedKey = storedKey; }
        public String getContentType() { return contentType; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public Long getFileSize() { return fileSize; }
        public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
        public String getSha256() { return sha256; }
        public void setSha256(String sha256) { this.sha256 = sha256; }
        public String getUploaderId() { return uploaderId; }
        public void setUploaderId(String uploaderId) { this.uploaderId = uploaderId; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    @Insert("""
        INSERT INTO tb_files (ref_type, ref_id, original_name, stored_key, content_type, file_size, sha256, uploader_id, is_deleted, created_at)
        VALUES (#{refType}, #{refId}, #{originalName}, #{storedKey}, #{contentType}, #{fileSize}, #{sha256}, #{uploaderId}, 0, #{createdAt})
        """)
    @Options(useGeneratedKeys = true, keyProperty = "fileId", keyColumn = "file_id")
    void insert(FileRow row);

    @Select("""
        SELECT file_id, ref_type, ref_id, original_name, content_type, file_size, sha256, uploader_id, created_at
        FROM tb_files
        WHERE is_deleted = 0
          AND (#{refType} = '' OR ref_type = #{refType})
          AND (#{refId} = '' OR ref_id = #{refId})
        ORDER BY file_id DESC
        """)
    List<Map<String, Object>> list(@Param("refType") String refType, @Param("refId") String refId);

    @Select("""
        SELECT file_id, ref_type, ref_id, original_name, stored_key, content_type, file_size, sha256, uploader_id, created_at
        FROM tb_files
        WHERE file_id = #{fileId} AND is_deleted = 0
        """)
    Map<String, Object> findActive(@Param("fileId") long fileId);

    @Update("UPDATE tb_files SET is_deleted = 1 WHERE file_id = #{fileId} AND is_deleted = 0")
    int markDeleted(@Param("fileId") long fileId);
}
