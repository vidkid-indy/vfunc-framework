// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend.files;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;
import org.springframework.web.util.WebUtils;
import vfunc.simplebackend.api.ApiException;
import vfunc.simplebackend.auth.SessionSupport;
import vfunc.simplebackend.auth.SessionUser;

/** Common attachment endpoints: upload, list, download, delete. */
@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileService files;
    private final SessionSupport sessions;

    public FileController(FileService files, SessionSupport sessions) {
        this.files = files;
        this.sessions = sessions;
    }

    @PostMapping("/upload")
    public Map<String, Object> upload(HttpServletRequest request) {
        SessionUser user = sessions.require();
        MultipartHttpServletRequest multipart = WebUtils.getNativeRequest(request, MultipartHttpServletRequest.class);
        if (multipart == null) {
            throw new ApiException(400, "FILE_REQUIRED", "Multipart file upload is required.");
        }
        MultipartFile file = multipart.getFile("file");
        String refType = multipart.getParameter("refType");
        String refId = multipart.getParameter("refId");
        return files.upload(user, file, refType, refId);
    }

    @GetMapping
    public List<Map<String, Object>> list(@RequestParam(required = false) String refType,
                                          @RequestParam(required = false) String refId) {
        sessions.require();
        return files.list(refType, refId);
    }

    @GetMapping("/download")
    public ResponseEntity<byte[]> download(@RequestParam(required = false) Long id) {
        sessions.require();
        if (id == null || id <= 0) {
            throw new ApiException(400, "BAD_REQUEST", "File id is required.");
        }
        FileService.DownloadedFile file = files.download(id);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(file.originalName(), StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(file.content());
    }

    @PostMapping("/delete")
    public Map<String, Object> delete(@RequestBody(required = false) Map<String, Object> body) {
        SessionUser user = sessions.require();
        Object rawId = body == null ? null : body.get("fileId");
        if (!(rawId instanceof Number n) || n.longValue() <= 0) {
            throw new ApiException(400, "BAD_REQUEST", "File id is required.");
        }
        files.delete(user, n.longValue());
        return Map.of("ok", true);
    }
}
