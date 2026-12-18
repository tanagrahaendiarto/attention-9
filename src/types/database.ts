
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "admin_users": {
                  Row: {
                    "created_at": string,"name": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"name": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"name"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"slug": string,"sort_order": number,"is_active": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"slug": string,"sort_order"?: number,"is_active"?: boolean
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"slug"?: string,"sort_order"?: number,"is_active"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"order_items": {
                  Row: {
                    "id": string,"order_id": string,"product_id": string,"product_name": string,"product_price": number,"quantity": number,"subtotal": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"order_id": string,"product_id": string,"product_name": string,"product_price": number,"quantity": number,"subtotal"?: never
                  }
                  Update: {
                    "id"?: string,"order_id"?: string,"product_id"?: string,"product_name"?: string,"product_price"?: number,"quantity"?: number,"subtotal"?: never
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"order_number_counters": {
                  Row: {
                    "day": string,"last_value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "day": string,"last_value"?: number
                  }
                  Update: {
                    "day"?: string,"last_value"?: number
                  }
                  Relationships: [
                    
                  ]
                },"orders": {
                  Row: {
                    "proof_upload_id": string
                    "access_token": string,"admin_note": string | null,"created_at": string,"customer_address": string | null,"customer_name": string,"customer_note": string | null,"customer_phone": string,"delivery_method": string,"id": string,"idempotency_key": string,"order_number": string,"order_status": string,"payload_fingerprint": string,"payment_due_at": string,"payment_status": string,"stock_restored_at": string | null,"subtotal": number,"total": number,"updated_at": string,"verified_at": string | null,"verified_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "proof_upload_id"?: string
                    "access_token": string,"admin_note"?: string | null,"created_at"?: string,"customer_address"?: string | null,"customer_name": string,"customer_note"?: string | null,"customer_phone": string,"delivery_method": string,"id"?: string,"idempotency_key": string,"order_number": string,"order_status"?: string,"payload_fingerprint": string,"payment_due_at"?: string,"payment_status"?: string,"stock_restored_at"?: string | null,"subtotal": number,"total": number,"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Update: {
                    "proof_upload_id"?: string
                    "access_token"?: string,"admin_note"?: string | null,"created_at"?: string,"customer_address"?: string | null,"customer_name"?: string,"customer_note"?: string | null,"customer_phone"?: string,"delivery_method"?: string,"id"?: string,"idempotency_key"?: string,"order_number"?: string,"order_status"?: string,"payload_fingerprint"?: string,"payment_due_at"?: string,"payment_status"?: string,"stock_restored_at"?: string | null,"subtotal"?: number,"total"?: number,"updated_at"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"payment_proofs": {
                  Row: {
                    "merchant_reference": string | null
                    "created_at": string,"id": string,"mime_type": string,"order_id": string,"rejection_reason": string | null,"reviewed_at": string | null,"reviewed_by": string | null,"size_bytes": number,"status": string,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "merchant_reference"?: string | null
                    "created_at"?: string,"id"?: string,"mime_type": string,"order_id": string,"rejection_reason"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"size_bytes": number,"status"?: string,"storage_path": string
                  }
                  Update: {
                    "merchant_reference"?: string | null
                    "created_at"?: string,"id"?: string,"mime_type"?: string,"order_id"?: string,"rejection_reason"?: string | null,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"size_bytes"?: number,"status"?: string,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payment_proofs_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "category_id": string,"created_at": string,"description": string,"id": string,"image_url": string,"is_active": boolean,"is_featured": boolean,"name": string,"price": number,"slug": string,"stock": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"created_at"?: string,"description"?: string,"id"?: string,"image_url": string,"is_active"?: boolean,"is_featured"?: boolean,"name": string,"price": number,"slug": string,"stock"?: number,"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string,"created_at"?: string,"description"?: string,"id"?: string,"image_url"?: string,"is_active"?: boolean,"is_featured"?: boolean,"name"?: string,"price"?: number,"slug"?: string,"stock"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "admin_save_category": { Args: { "p_id": string | null; "p_name": string; "p_slug": string; "p_active": boolean }; Returns: string },
            "admin_delete_category": { Args: { "p_id": string }; Returns: boolean },
            "admin_cancel_order":
{ Args: { "p_order_id": string,"p_reason": string,"p_confirm_unshipped": boolean }; Returns: Json
                           },
"admin_set_order_status":
{ Args: { "p_order_id": string,"p_status": string }; Returns: Json
                           },
"admin_verify_payment":
{ Args: { "p_approve": boolean,"p_note": string,"p_order_id": string,"p_proof_id": string,"p_merchant_reference": string | null,"p_merchant_amount": number | null }; Returns: Json
                           },
"expire_unpaid_orders":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"get_order":
{ Args: { "p_access_token": string,"p_order_number": string }; Returns: Json
                           },
"place_order":
{ Args: { "p_customer_address": string,"p_customer_name": string,"p_customer_note": string,"p_customer_phone": string,"p_delivery_method": string,"p_idempotency_key": string,"p_items": Json,"p_client_key": string }; Returns: Json
                            },
"get_payment_upload_path":
{ Args: { "p_access_token": string,"p_order_number": string }; Returns: string | null },
"list_admin_orders_page":
{ Args: { "p_order_number": string | null,"p_waiting": boolean,"p_sort": string | null,"p_offset": number,"p_limit": number };
  Returns: Pick<Database["public"]["Tables"]["orders"]["Row"],
    "id" | "order_number" | "customer_name" | "customer_phone" | "total" | "payment_status" |
    "order_status" | "payment_due_at" | "created_at" | "stock_restored_at">[] },
"admin_save_product":
{ Args: { "p_id": string,"p_create": boolean,"p_name": string,"p_category_id": string,"p_description": string,"p_price": number,"p_stock": number,"p_image_path": string | null }; Returns: string },
"admin_set_product_active":
{ Args: { "p_id": string,"p_active": boolean }; Returns: boolean },
"admin_add_product_stock":
{ Args: { "p_id": string,"p_units": number,"p_request_id": string }; Returns: number },
"admin_daily_sales":
{ Args: { "p_day": string }; Returns: Json },
"admin_daily_sales_rows":
{ Args: { "p_day": string,"p_until": string,"p_after_at": string | null,"p_after_id": string | null };
  Returns: { id: string; order_number: string; verified_at: string; total: number; merchant_reference: string | null }[] },
"submit_payment_proof":
{ Args: { "p_access_token": string,"p_order_number": string,"p_storage_path": string }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
