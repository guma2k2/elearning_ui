"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { FormInput } from "@/components/Form";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PaginationBar } from "@/components/ui/PaginationBar";
import {
  useAdminStudentsQuery,
  useToggleStudentStatusMutation,
} from "@/features/admin/api/adminApi";
import {
  keywordFilterSchema,
  type KeywordFilterValues,
} from "@/features/admin/schemas/adminSchemas";

const PAGE_SIZE = 10;

export function StudentsView() {
  const [pageNum, setPageNum] = useState(0);
  const [keyword, setKeyword] = useState("");

  const studentsQuery = useAdminStudentsQuery(pageNum, PAGE_SIZE, keyword);
  const toggleMutation = useToggleStudentStatusMutation();

  const { control, handleSubmit } = useForm<KeywordFilterValues>({
    resolver: zodResolver(keywordFilterSchema),
    defaultValues: { keyword: "" },
  });

  const onSearch = (values: KeywordFilterValues) => {
    setPageNum(0);
    setKeyword(values.keyword.trim());
  };

  const pageData = studentsQuery.data;
  const students = pageData?.content ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Students Management</h1>

      <form
        onSubmit={handleSubmit(onSearch)}
        className="flex max-w-md items-start gap-2"
      >
        <div className="flex-1">
          <FormInput
            control={control}
            name="keyword"
            placeholder="Search by name or email..."
            aria-label="Search students"
          />
        </div>
        <Button type="submit" variant="secondary">
          <Search className="h-4 w-4" />
          Search
        </Button>
      </form>

      {studentsQuery.isLoading ? (
        <TableSkeleton columns={5} rows={6} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">{student.id}</td>
                    <td className="px-4 py-3 font-medium">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {student.email}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={student.active ? "default" : "destructive"}
                      >
                        {student.active ? "Active" : "Blocked"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          toggleMutation.mutate({
                            id: student.id,
                            status: !student.active,
                          })
                        }
                      >
                        {student.active ? "Block" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {pageData && (
        <PaginationBar
          pageNum={pageData.pageNumber}
          totalPages={pageData.totalPages}
          totalElements={pageData.totalElements}
          onPageChange={setPageNum}
        />
      )}
    </div>
  );
}
