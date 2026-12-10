// SPDX-License-Identifier: Apache-2.0
package vfunc.simplebackend;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import vfunc.simplebackend.auth.SessionUser;

/** Upload, list, download, delete, extension allow-list, CSRF header, and ownership checks for /api/files. */
@SpringBootTest(properties = "simplebackend.limits.auth-per-minute=100000")
@AutoConfigureMockMvc
class FileFlowTest {

    @Autowired
    MockMvc mvc;

    private static final Pattern FILE_ID = Pattern.compile("\"file_id\"\\s*:\\s*(\\d+)");

    private static RequestPostProcessor as(String id, String role) {
        SessionUser principal = new SessionUser(id, id, null, List.of(role));
        return authentication(UsernamePasswordAuthenticationToken.authenticated(
                principal, null, List.of(new SimpleGrantedAuthority(role))));
    }

    @Test
    void uploadListDownloadAndOwnershipDeleteFlow() throws Exception {
        byte[] payload = "hello vfunc attachment".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile("file", "report.txt", "text/plain", payload);

        MvcResult uploaded = mvc.perform(multipart("/api/files/upload")
                        .file(file)
                        .param("refType", "BOARD")
                        .param("refId", "42")
                        .content(payload)
                        .header("X-Requested-With", "vfunc")
                        .with(as("user", "R_USER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.original_name").value("report.txt"))
                .andExpect(jsonPath("$.ref_type").value("BOARD"))
                .andExpect(jsonPath("$.ref_id").value("42"))
                .andExpect(jsonPath("$.uploader_id").value("user"))
                .andReturn();

        Matcher m = FILE_ID.matcher(uploaded.getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertTrue(m.find(), "file_id missing in response");
        long fileId = Long.parseLong(m.group(1));

        mvc.perform(get("/api/files").param("refType", "BOARD").param("refId", "42").with(as("dev", "R_DEV")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].file_id").value(fileId));

        MvcResult downloaded = mvc.perform(get("/api/files/download").param("id", String.valueOf(fileId)).with(as("dev", "R_DEV")))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("attachment")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andReturn();
        assertArrayEquals(payload, downloaded.getResponse().getContentAsByteArray());

        // Another non-admin user cannot delete someone else's upload.
        mvc.perform(post("/api/files/delete")
                        .header("X-Requested-With", "vfunc")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fileId\":" + fileId + "}")
                        .with(as("dev", "R_DEV")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN"));

        // Owner deletes their own file; subsequent download is 404.
        mvc.perform(post("/api/files/delete")
                        .header("X-Requested-With", "vfunc")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fileId\":" + fileId + "}")
                        .with(as("user", "R_USER")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ok").value(true));

        mvc.perform(get("/api/files/download").param("id", String.valueOf(fileId)).with(as("user", "R_USER")))
                .andExpect(status().isNotFound());
    }

    @Test
    void dangerousExtensionsAndMissingCsrfHeaderAreRefused() throws Exception {
        for (String badName : new String[] {"evil.svg", "page.html", "run.js", "tool.exe"}) {
            MockMultipartFile bad = new MockMultipartFile("file", badName, "application/octet-stream", "x".getBytes(StandardCharsets.UTF_8));
            mvc.perform(multipart("/api/files/upload")
                            .file(bad)
                            .content(new byte[] {1})
                            .header("X-Requested-With", "vfunc")
                            .with(as("user", "R_USER")))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.error.code").value("BAD_FILE_TYPE"));
        }

        // Missing X-Requested-With header is still blocked by ApiGuardFilter on multipart upload.
        MockMultipartFile ok = new MockMultipartFile("file", "note.txt", "text/plain", "hi".getBytes(StandardCharsets.UTF_8));
        mvc.perform(multipart("/api/files/upload")
                        .file(ok)
                        .content(new byte[] {1, 2})
                        .with(as("user", "R_USER")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error.code").value("FORBIDDEN_ORIGIN"));
    }
}
