package com.naukripoint.repository;

import com.naukripoint.model.Job;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
       @Query("SELECT j FROM Job j WHERE j.status = :status " +
                 "AND (j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) " +
                 "AND (j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    List<Job> findByStatus(@Param("status") Job.JobStatus status);
    
    @Query("SELECT j FROM Job j WHERE j.status = :status " +
           "AND (j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) " +
           "AND (j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    Page<Job> findByStatusPaged(@Param("status") Job.JobStatus status, Pageable pageable);
    
    @Query("SELECT j FROM Job j WHERE j.status = 'ACTIVE' " +
           "AND j.featured = true " +
           "AND (j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) " +
           "AND (j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    List<Job> findFeaturedJobs(Pageable pageable);
    
    List<Job> findByCategory(String category);
    List<Job> findByPostedById(Long userId);
    List<Job> findByCompanyId(Long companyId);

    @Query("SELECT j FROM Job j WHERE " +
           "(LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(j.skills) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND j.status = 'ACTIVE' " +
           "AND (j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) " +
           "AND (j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    List<Job> searchByKeyword(@Param("keyword") String keyword);

    @Query("SELECT j FROM Job j WHERE " +
           "(:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:category IS NULL OR j.category = :category) AND " +
           "j.status = 'ACTIVE' AND " +
           "(j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) AND " +
           "(j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    List<Job> searchJobs(@Param("keyword") String keyword,
                         @Param("location") String location,
                         @Param("category") String category);
                         
    @Query("SELECT j FROM Job j WHERE " +
           "(:keyword IS NULL OR LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) AND " +
           "(:category IS NULL OR j.category = :category) AND " +
           "j.status = 'ACTIVE' AND " +
           "(j.applyDate <= CURRENT_DATE OR j.applyDate IS NULL) AND " +
           "(j.expireDate >= CURRENT_DATE OR j.expireDate IS NULL)")
    Page<Job> searchJobsPaged(@Param("keyword") String keyword,
                               @Param("location") String location,
                               @Param("category") String category,
                               Pageable pageable);
}
